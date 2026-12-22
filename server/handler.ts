import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const ALLOWED_EMOTIONS = [
  "喜悦",
  "平静",
  "感激",
  "低落",
  "焦虑",
  "愤怒",
  "疲惫",
  "孤独",
] as const;

const COLLAGE_MOTIFS = [
  "branch",
  "bouquet",
  "catstar",
  "firework",
  "xmas",
  "cake",
  "cone",
  "fountain",
  "rose",
] as const;

const HIGH_RISK_PATTERNS = [
  /不想活/,
  /活不下去/,
  /想自杀/,
  /结束生命/,
  /轻生/,
  /割腕/,
  /跳楼/,
  /吞药/,
  /告别信/,
  /离开这个世界/,
];

const MEDIUM_RISK_PATTERNS = [
  /活着好累/,
  /撑不住了/,
  /消失就好了/,
  /伤害自己/,
  /自残/,
  /毫无意义/,
];

const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || "https://hilary-yi.github.io")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

const CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-3.8-flash";
const TRANSCRIBE_MODEL = process.env.GEMINI_TRANSCRIBE_MODEL || "gemini-3.8-flash";

const ChatRequestSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "xiaoqi"]),
        content: z.string().max(2000),
      }),
    )
    .max(24)
    .optional(),
});

const TranscribeRequestSchema = z.object({
  audioBase64: z.string().min(16).max(22_000_000),
  mimeType: z
    .string()
    .regex(/^audio\/(webm|mp4|mpeg|mp3|wav|ogg|m4a)(;.*)?$/i)
    .default("audio/webm"),
});

const SealRequestSchema = z.object({
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  userMessages: z.array(z.string().trim().min(1).max(2000)).min(1).max(50),
  hasPhoto: z.boolean().optional(),
});

const DiaryDraftSchema = z.object({
  title: z.string().trim().min(1).max(14),
  content: z.string().trim().min(50).max(500),
  keywords: z.array(z.string().trim().min(1).max(12)).min(3).max(5),
  interpretation: z.string().trim().min(8).max(220),
  comfort_note: z.string().trim().min(8).max(220),
  micro_advice: z.string().trim().min(5).max(140),
  collage_motif: z.enum(COLLAGE_MOTIFS).default("branch"),
});

const EmotionResultSchema = z.object({
  emotions: z
    .array(
      z.object({
        label: z.enum(ALLOWED_EMOTIONS),
        intensity: z.number().int().min(1).max(10),
      }),
    )
    .min(1)
    .max(3),
  mood_score: z.number().min(1).max(10),
  is_low_mood: z.boolean(),
  needs_comfort: z.boolean(),
  risk_level: z.enum(["none", "low", "medium", "high"]),
});

let aiClient: GoogleGenAI | null = null;

function hasConfiguredApiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim() || "";
  return key.length > 0 && key !== "MY_GEMINI_API_KEY";
}

function getAi(): GoogleGenAI {
  if (!aiClient) {
    // Netlify AI Gateway injects GEMINI_API_KEY and GOOGLE_GEMINI_BASE_URL.
    aiClient = new GoogleGenAI({});
  }
  return aiClient;
}

function parseModelJson(text?: string): any {
  const raw = (text || "").trim();
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned || "{}");
}

function deterministicRiskCheck(text: string): "none" | "medium" | "high" {
  for (const pat of HIGH_RISK_PATTERNS) {
    if (pat.test(text)) return "high";
  }
  for (const pat of MEDIUM_RISK_PATTERNS) {
    if (pat.test(text)) return "medium";
  }
  return "none";
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const e = err as { status?: number; message?: string };
  const msg = e?.message || "服务暂时不可用，请稍后重试。";
  console.error("Gemini API error:", { status: e?.status, message: msg });
  if (msg.includes("API_KEY_INVALID") || msg.includes("PERMISSION_DENIED") || e?.status === 403) {
    return { status: 403, message: "AI 服务配置暂时异常，请稍后再试。" };
  }
  if (msg.includes("RESOURCE_EXHAUSTED") || e?.status === 429) {
    return { status: 429, message: "当前调用频次已达上限，请稍后再试。" };
  }
  return { status: 502, message: "小栖刚刚打了个盹，请稍后重试。" };
}

function buildHeaders(
  request: Request,
  extraHeaders?: Record<string, string>,
): Headers {
  const headers = new Headers({
    "content-type": "application/json; charset=utf-8",
    "access-control-allow-headers": "content-type",
    "access-control-allow-methods": "GET, POST, OPTIONS",
  });

  const origin = request.headers.get("origin");
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers.set("access-control-allow-origin", origin);
    headers.set("vary", "Origin");
  }

  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      headers.set(key, value);
    }
  }
  return headers;
}

function jsonResponse(
  request: Request,
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: buildHeaders(request, extraHeaders),
  });
}

function normalizeApiPath(rawPath: string): string {
  let path = rawPath || "/";
  const functionPrefix = "/.netlify/functions/api";
  if (path === functionPrefix) {
    path = "/api";
  } else if (path.startsWith(`${functionPrefix}/`)) {
    path = `/api${path.slice(functionPrefix.length)}`;
  }
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  return path;
}

async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export default async function handler(request: Request): Promise<Response> {
  const method = request.method.toUpperCase();
  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: buildHeaders(request) });
  }

  const url = new URL(request.url);
  const path = normalizeApiPath(url.pathname);

  try {
    if (method === "GET" && path === "/api/health") {
      return jsonResponse(request, { ok: true, aiReady: hasConfiguredApiKey() });
    }

    // 1. Companion chat with 小栖 (listening and gentle companionship, no diagnosis)
    if (method === "POST" && path === "/api/chat") {
      if (!hasConfiguredApiKey()) {
        return jsonResponse(
          request,
          { error: "小栖暂时不在线，请稍后再来。" },
          503,
        );
      }

      const parsed = ChatRequestSchema.safeParse(await readJsonBody(request));
      if (!parsed.success) {
        return jsonResponse(request, { error: "输入内容格式不正确或过长。" }, 400);
      }

      const { message, history = [] } = parsed.data;
      const ruleRisk = deterministicRiskCheck(message);

      try {
        const priorContext = history
          .slice(-10)
          .map((h) => `${h.role === "user" ? "来访者" : "小栖"}：${h.content}`)
          .join("\n");

        const inputPrompt = priorContext
          ? `以下是刚才的对话片段：\n${priorContext}\n\n来访者刚说：${message}\n请以「小栖」的身份温柔回应（45到95个汉字左右，自然口语，像坐在雪夜温室壁炉边的朋友，先接住感受再轻轻回应，不做说教，不给医疗诊断，不使用列表或markdown符号）。`
          : `来访者刚走进暖绿雪屋，对你说：${message}\n请以「小栖」的身份温柔回应（45到95个汉字左右，自然口语，先接住感受，不做说教，不给医疗诊断，不使用列表或markdown符号）。`;

        const response = await getAi().models.generateContent({
          model: CHAT_MODEL,
          contents: inputPrompt,
          config: {
            systemInstruction:
              "你是「栖忆」花园里的倾听伙伴「小栖」。你温和、克制、安静，陪用户把今天的琐事和情绪轻轻放进花园里。你永远不做心理或医疗诊断，不打鸡血、不说教；当对方流露严重自我伤害念头时，温柔提醒对方不必独自扛着，可以联系信任的人或拨打全国统一心理援助热线 12356。",
          },
        });

        const reply = response.text?.trim();
        if (!reply) {
          return jsonResponse(request, { error: "小栖没能整理出回应，请再试一次。" }, 502);
        }

        return jsonResponse(request, { reply, riskSignal: ruleRisk });
      } catch (err) {
        const { status, message: errMsg } = extractGeminiError(err);
        return jsonResponse(request, { error: errMsg }, status);
      }
    }

    // 2. Voice-to-text transcription (audio stays in memory and is never stored)
    if (method === "POST" && path === "/api/transcribe") {
      if (!hasConfiguredApiKey()) {
        return jsonResponse(
          request,
          { error: "语音转写服务暂未就绪，您可以直接使用文字和小栖聊聊。", fallbackToText: true },
          503,
        );
      }

      const parsed = TranscribeRequestSchema.safeParse(await readJsonBody(request));
      if (!parsed.success) {
        return jsonResponse(
          request,
          { error: "未收到有效的音频片段。", fallbackToText: true },
          400,
        );
      }

      const cleanMime = parsed.data.mimeType.split(";")[0].trim().toLowerCase();
      const base64Data = parsed.data.audioBase64.replace(/^data:[^;]+;base64,/, "");

      try {
        const response = await getAi().models.generateContent({
          model: TRANSCRIBE_MODEL,
          contents: [
            {
              role: "user",
              parts: [
                { inlineData: { mimeType: cleanMime, data: base64Data } },
                {
                  text: "请准确转写这段中文语音为简体中文文字，保留说话人的自然标点，只输出转写后的纯文本，不要添加任何解释。",
                },
              ],
            },
          ],
        });

        return jsonResponse(request, {
          transcript: (response.text || "").trim(),
          audioRetained: false,
        });
      } catch (err) {
        const { status, message: errMsg } = extractGeminiError(err);
        return jsonResponse(request, { error: errMsg, fallbackToText: true }, status);
      }
    }

    // 3. Seal today's conversation into a diary and independently classify emotion/risk
    if (method === "POST" && path === "/api/diary/seal") {
      if (!hasConfiguredApiKey()) {
        return jsonResponse(
          request,
          { error: "手记整理服务暂时不可用，请稍后再试。" },
          503,
        );
      }

      const parsed = SealRequestSchema.safeParse(await readJsonBody(request));
      if (!parsed.success) {
        return jsonResponse(request, { error: "今天还没有收集到足够的对话内容。" }, 400);
      }

      const { dateKey, userMessages, hasPhoto = false } = parsed.data;
      const rawUserCorpus = userMessages.join("\n");

      try {
        const draftResponse = await getAi().models.generateContent({
          model: CHAT_MODEL,
          contents: `日期：${dateKey}\n用户今日全部倾诉记录：\n${userMessages
            .map((m, i) => `${i + 1}. ${m}`)
            .join("\n")}\n${hasPhoto ? "（注：用户今天也放上了一张照片。）" : ""}\n\n请整理为 JSON：title（不超过14字）、content（120至300字第一人称手记）、keywords（3至5个简短关键词）、interpretation（温和不诊断的情绪解读，约35-90字）、comfort_note（给今天自己的小安慰，约25-70字）、micro_advice（一个微小可行的生活建议，约15-45字）、collage_motif（从给定九种意象中选最贴合的一个）。`,
          config: {
            systemInstruction:
              "你是「栖忆」的纸页整理助手。只根据用户今天说过的真实内容整理成一篇第一人称中文心情日记，严格忠实细节，绝不编造用户没有提及的人名、地点或事件，不输出任何医疗诊断词或情绪分数。",
            responseMimeType: "application/json",
            responseJsonSchema: {
              type: "object",
              properties: {
                title: { type: "string" },
                content: { type: "string" },
                keywords: { type: "array", items: { type: "string" } },
                interpretation: { type: "string" },
                comfort_note: { type: "string" },
                micro_advice: { type: "string" },
                collage_motif: { type: "string", enum: [...COLLAGE_MOTIFS] },
              },
              required: [
                "title",
                "content",
                "keywords",
                "interpretation",
                "comfort_note",
                "micro_advice",
                "collage_motif",
              ],
            },
          },
        });

        const draftRaw = parseModelJson(draftResponse.text);
        const draft = DiaryDraftSchema.parse({
          ...draftRaw,
          title:
            typeof draftRaw?.title === "string"
              ? draftRaw.title.slice(0, 14)
              : "雪屋里的今天",
        });

        const classifierResponse = await getAi().models.generateContent({
          model: CHAT_MODEL,
          contents: `日记正文：\n${draft.content}\n\n用户原始话语：\n${rawUserCorpus}`,
          config: {
            systemInstruction:
              "你是一个独立的中文情绪分类与安全风险评估头。仅依据输入的日记正文与用户原始倾诉判断，绝不参考助手回复，不做医疗诊断。情绪标签严格限定在：喜悦、平静、感激、低落、焦虑、愤怒、疲惫、孤独。最多输出3个，按 intensity（1-10整数）降序排列。mood_score 为 1.0 到 10.0（<=4.0 为低落）。risk_level 严格为 none/low/medium/high（出现明显轻生/自伤意念时必须为 high）。",
            responseMimeType: "application/json",
            responseJsonSchema: {
              type: "object",
              properties: {
                emotions: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      label: { type: "string", enum: [...ALLOWED_EMOTIONS] },
                      intensity: { type: "integer" },
                    },
                    required: ["label", "intensity"],
                  },
                },
                mood_score: { type: "number" },
                is_low_mood: { type: "boolean" },
                needs_comfort: { type: "boolean" },
                risk_level: { type: "string", enum: ["none", "low", "medium", "high"] },
              },
              required: [
                "emotions",
                "mood_score",
                "is_low_mood",
                "needs_comfort",
                "risk_level",
              ],
            },
          },
        });

        const clsRaw = parseModelJson(classifierResponse.text);
        const normalizedEmotions = Array.isArray(clsRaw.emotions)
          ? clsRaw.emotions
              .slice(0, 3)
              .map((e: { label: string; intensity: number }) => ({
                label: e.label,
                intensity: Math.max(1, Math.min(10, Math.round(Number(e.intensity) || 5))),
              }))
              .sort(
                (a: { intensity: number }, b: { intensity: number }) =>
                  b.intensity - a.intensity,
              )
          : [{ label: "平静", intensity: 5 }];

        const clampedScore = Number(
          Math.max(1, Math.min(10, Number(clsRaw.mood_score) || 5.5)).toFixed(1),
        );
        const deterministicRisk = deterministicRiskCheck(
          `${draft.content}\n${rawUserCorpus}`,
        );
        const riskRank = { none: 0, low: 1, medium: 2, high: 3 } as const;
        const modelRisk = (
          ["none", "low", "medium", "high"].includes(clsRaw.risk_level)
            ? clsRaw.risk_level
            : "none"
        ) as "none" | "low" | "medium" | "high";
        const finalRisk =
          riskRank[deterministicRisk] > riskRank[modelRisk]
            ? deterministicRisk
            : modelRisk;

        const emotionResult = EmotionResultSchema.parse({
          emotions: normalizedEmotions,
          mood_score: clampedScore,
          is_low_mood: clampedScore <= 4.0,
          needs_comfort:
            Boolean(clsRaw.needs_comfort) ||
            clampedScore <= 4.0 ||
            finalRisk === "medium" ||
            finalRisk === "high",
          risk_level: finalRisk,
        });

        return jsonResponse(request, {
          entry: {
            dateKey,
            title: draft.title,
            content: draft.content,
            keywords: draft.keywords,
            interpretation: draft.interpretation,
            comfortNote: draft.comfort_note,
            microAdvice: draft.micro_advice,
            collageMotif: draft.collage_motif,
            emotions: emotionResult.emotions,
            moodScore: emotionResult.mood_score,
            isLowMood: emotionResult.is_low_mood,
            needsComfort: emotionResult.needs_comfort,
            riskLevel: emotionResult.risk_level,
          },
        });
      } catch (err) {
        if (err instanceof z.ZodError || err instanceof SyntaxError) {
          return jsonResponse(
            request,
            { error: "整理手记时纸页没叠好，请再点一次重试。", retryable: true },
            502,
          );
        }
        const { status, message: errMsg } = extractGeminiError(err);
        return jsonResponse(request, { error: errMsg, retryable: true }, status);
      }
    }

    return jsonResponse(request, { error: "接口不存在" }, 404);
  } catch (err) {
    console.error("API handler failed:", err);
    return jsonResponse(request, { error: "服务暂时不可用，请稍后重试。" }, 500);
  }
}
