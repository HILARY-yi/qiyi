import { useRef, useState, type ChangeEvent } from 'react';
import { BookOpen, ImagePlus, Mic, Moon, Square, Volume2, X } from 'lucide-react';
import type { CareLetter, ChatTurn, DiaryEntry } from '../types';
import { blobToBase64, stripExifAndResize } from '../lib/imageUtils';
import { apiUrl, assetUrl } from '../lib/publicUrl';
import { CrisisSupportCard } from './CrisisSupportCard';

interface SnowyGreenhouseProps {
  dateKey: string;
  turns: ChatTurn[];
  careLetters: CareLetter[];
  todayDiary?: DiaryEntry;
  readOnlySample: boolean;
  ambientMuted: boolean;
  onToggleAmbient: () => void;
  onAddTurns: (userTurn: ChatTurn, xiaoqiTurn: ChatTurn) => void;
  onSealedDiary: (entry: DiaryEntry) => void;
  onOpenDiary: (entry: DiaryEntry) => void;
  onMarkLetterRead: (letterId: string) => void;
}

const SNOWFLAKES = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 5.6 + 3) % 96}%`,
  size: `${3 + (i % 3) * 1.4}px`,
  duration: `${7.5 + (i % 5) * 1.9}s`,
  delay: `${-(i * 1.2)}s`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 6)}px`,
}));

/** Mini circular bunny avatar cropped gently from the oil painting */
function BunnyAvatar() {
  return (
    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-[#FFFDF8] bg-[#DCE9EE] shadow-sm">
      <img
        src={assetUrl('/src/assets/images/oil_cover_bunny_boat_1797936212670.jpg')}
        alt="小栖"
        className="h-full w-full scale-[2.6] object-cover object-[50%_38%]"
      />
    </div>
  );
}

export function SnowyGreenhouse({
  dateKey,
  turns,
  careLetters,
  todayDiary,
  readOnlySample,
  ambientMuted,
  onToggleAmbient,
  onAddTurns,
  onSealedDiary,
  onOpenDiary,
  onMarkLetterRead,
}: SnowyGreenhouseProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [sealing, setSealing] = useState(false);
  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showCrisis, setShowCrisis] = useState(false);
  const [lastInputWasVoice, setLastInputWasVoice] = useState(false);
  const [activeLetterIdx, setActiveLetterIdx] = useState(0);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const feedEndRef = useRef<HTMLDivElement>(null);

  const todayTurns = turns.filter((t) => t.dateKey === dateKey);
  const userUtterances = todayTurns.filter((t) => t.role === 'user');
  const activeLetter = careLetters[Math.min(activeLetterIdx, Math.max(0, careLetters.length - 1))] || null;

  function scrollToBottom() {
    window.setTimeout(() => {
      feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 60);
  }

  async function toggleRecording() {
    if (readOnlySample) {
      setNotice('当前为样例只读模式。点击右上角「进入私密空间」即可与小栖语音交谈。');
      return;
    }

    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setNotice('当前浏览器暂不支持录音，可直接打字和小栖说说今天。');
      inputRef.current?.focus();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        chunksRef.current = [];
        await transcribeAudio(blob, mime);
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordSeconds(0);
      setNotice(null);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setNotice('未能取得麦克风权限，已无缝切换回文字输入。');
      inputRef.current?.focus();
    }
  }

  async function transcribeAudio(blob: Blob, mimeType: string) {
    if (blob.size === 0) return;
    setTranscribing(true);
    setNotice(null);
    try {
      const audioBase64 = await blobToBase64(blob);
      const resp = await fetch(apiUrl('/api/transcribe'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64, mimeType }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.transcript) {
        setNotice(data.error || '刚才的声音没听清，可直接打字补上。');
        inputRef.current?.focus();
        return;
      }
      setDraft((prev) => (prev ? `${prev} ${data.transcript}` : data.transcript));
      setLastInputWasVoice(true);
      setNotice('已转为文字（原始音频已即刻销毁），可先修正错字再发送。');
      inputRef.current?.focus();
    } catch {
      setNotice('语音转写暂时断线，请改为文字输入。');
      inputRef.current?.focus();
    } finally {
      setTranscribing(false);
    }
  }

  async function handleSend() {
    const content = draft.trim();
    if (!content || sending) return;
    if (readOnlySample) {
      setNotice('当前为样例只读模式，点击右上角「进入私密空间」即可发送消息。');
      return;
    }

    setSending(true);
    setNotice(null);
    const inputType = lastInputWasVoice ? 'voice_transcript' : 'text';
    setDraft('');
    setLastInputWasVoice(false);

    try {
      const resp = await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          history: todayTurns.slice(-10).map((t) => ({ role: t.role, content: t.content })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setNotice(data.error || '消息未能送达小栖，请稍后再试。');
        setDraft(content);
        return;
      }

      if (data.riskSignal === 'high') {
        setShowCrisis(true);
      }

      const nowIso = new Date().toISOString();
      const userTurn: ChatTurn = {
        id: `u-${Date.now()}`,
        dateKey,
        role: 'user',
        inputType,
        content,
        createdAt: nowIso,
      };
      const xiaoqiTurn: ChatTurn = {
        id: `x-${Date.now() + 1}`,
        dateKey,
        role: 'xiaoqi',
        inputType: 'assistant',
        content: data.reply,
        createdAt: nowIso,
      };
      onAddTurns(userTurn, xiaoqiTurn);
      scrollToBottom();
    } catch {
      setNotice('网络波动，已保留这段文字。');
      setDraft(content);
    } finally {
      setSending(false);
    }
  }

  async function handlePhotoPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const stripped = await stripExifAndResize(file, 1080, 0.84);
      setPendingPhoto(stripped);
      setNotice('今日照片已附上（自动移除 EXIF/GPS 位置信息）。');
    } catch {
      setNotice('照片无法读取，换一张试试吧。');
    } finally {
      e.target.value = '';
    }
  }

  async function handleSealToday() {
    if (readOnlySample || sealing || userUtterances.length === 0) return;
    setSealing(true);
    setNotice(null);
    try {
      const resp = await fetch(apiUrl('/api/diary/seal'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dateKey,
          userMessages: userUtterances.map((u) => u.content),
          hasPhoto: Boolean(pendingPhoto),
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.entry) {
        setNotice(data.error || '整理今日手记失败，请重试。');
        return;
      }

      const entry: DiaryEntry = {
        ...data.entry,
        id: todayDiary?.id || `diary-${dateKey}`,
        photoDataUrl: pendingPhoto || todayDiary?.photoDataUrl || null,
        createdAt: new Date().toISOString(),
      };

      if (entry.riskLevel === 'high') {
        setShowCrisis(true);
      }

      onSealedDiary(entry);
      onOpenDiary(entry);
    } catch {
      setNotice('网络波动，整理手记未能完成。');
    } finally {
      setSealing(false);
    }
  }

  return (
    <div className="scene-enter space-y-7">
      {/* Card 1: 和小栖说说今天 — Exact luminous cream split layout with oil-painted snowy cabin, bunny & cat */}
      <section className="paper-card overflow-hidden rounded-[28px] p-4 md:p-5">
        <div className="grid items-stretch gap-5 lg:grid-cols-[44%_1fr]">
          {/* Left oil-painted winter greenhouse with bunny & cat + gentle snowfall */}
          <div className="relative min-h-[280px] overflow-hidden rounded-[22px] bg-[#D8E7EC] lg:min-h-[430px]">
            <img
              src={assetUrl('/src/assets/images/oil_cabin_bunny_cat_1797936214625.jpg')}
              alt="油画风格的暖绿雪屋、喝热可可的小兔子与木栅栏上的猫咪"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {SNOWFLAKES.map((f, idx) => (
                <span
                  key={idx}
                  className="snowflake"
                  style={{
                    left: f.left,
                    width: f.size,
                    height: f.size,
                    animationDuration: f.duration,
                    animationDelay: f.delay,
                    // @ts-expect-error custom CSS var for snow drift
                    '--drift': f.drift,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Right quiet warm cream chat room */}
          <div className="flex flex-col justify-between px-1 py-2 md:px-3">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFE6D8] pb-4">
              <div>
                <h1 className="font-diary text-2xl font-semibold text-[#3E3934]">
                  和小栖说说今天
                </h1>
                <p className="mt-1 text-xs text-[#7C7268]">
                  雪落得很轻，炉火刚刚暖起来，我一直在听。
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleAmbient}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-[#FAF6EE] px-3.5 text-xs text-[#6B6259] transition hover:bg-[#F1E8D8] whitespace-nowrap shrink-0"
                >
                  {ambientMuted ? (
                    <Moon className="h-3.5 w-3.5 text-[#A5896A]" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#7A926B]" />
                  )}
                  <span>{ambientMuted ? '雪夜微风' : '风声播放中'}</span>
                </button>

                {todayDiary && (
                  <button
                    type="button"
                    onClick={() => onOpenDiary(todayDiary)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#E2D6C5] bg-[#FFFDF8] px-3.5 text-xs font-medium text-[#54634C] transition hover:bg-[#F6EFE2] whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>今日手记</span>
                  </button>
                )}

                {userUtterances.length > 0 && !readOnlySample && (
                  <button
                    type="button"
                    onClick={handleSealToday}
                    disabled={sealing}
                    className="min-h-[34px] rounded-full bg-[#E4B974] px-3.5 text-xs font-semibold text-[#3D3122] transition hover:brightness-105 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    {sealing ? '整理中…' : '收好今天'}
                  </button>
                )}
              </div>
            </div>

            {/* Quiet parchment chat stream */}
            <div className="my-5 flex max-h-[290px] min-h-[210px] flex-1 flex-col gap-4 overflow-y-auto pr-1">
              {todayTurns.map((turn) =>
                turn.role === 'xiaoqi' ? (
                  <div key={turn.id} className="flex max-w-[88%] items-start gap-3">
                    <BunnyAvatar />
                    <div className="rounded-2xl border border-[#EDE3D4] bg-[#FFFDF9] px-4 py-3 text-sm leading-6 text-[#443E38] shadow-[0_2px_10px_rgba(114,96,78,0.04)]">
                      {turn.content}
                    </div>
                  </div>
                ) : (
                  <div key={turn.id} className="ml-auto flex max-w-[82%] flex-col items-end">
                    <div className="rounded-2xl border border-[#EFD6DA] bg-[#F9E6E8] px-4 py-3 text-sm leading-6 text-[#4F3B40] shadow-[0_2px_10px_rgba(180,120,136,0.06)]">
                      {turn.content}
                    </div>
                    {turn.inputType === 'voice_transcript' && (
                      <span className="mt-1 text-[10px] text-[#9A8E83]">语音转文字</span>
                    )}
                  </div>
                ),
              )}

              {sending && (
                <div className="flex items-center gap-3 text-xs text-[#8C8277]">
                  <BunnyAvatar />
                  <span>小栖正在炉火边轻轻听着…</span>
                </div>
              )}
              <div ref={feedEndRef} />
            </div>

            {/* Photo preview strip */}
            {pendingPhoto && (
              <div className="mb-3 flex items-center gap-3 rounded-2xl border border-[#E6DDD0] bg-[#FAF6EE] p-2">
                <img
                  src={pendingPhoto}
                  alt="今日主照片预览"
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <span className="flex-1 text-xs text-[#6B6259]">
                  已附上今日主照片（整理手记时一并放进信封）
                </span>
                <button
                  type="button"
                  aria-label="移除照片"
                  onClick={() => setPendingPhoto(null)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[#7C7268] hover:bg-[#EBDFC9]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Status / gentle voice notice */}
            {notice && (
              <div
                role="status"
                className="mb-3 rounded-xl bg-[#F2EDE2] px-4 py-2 text-xs text-[#5E544B]"
              >
                {notice}
              </div>
            )}

            {/* Live recording gentle wave bar */}
            {(recording || transcribing) && (
              <div className="mb-3 flex items-center gap-3 rounded-full bg-[#F8EFE2] px-4 py-2 text-xs text-[#8B6240]">
                <div className="flex h-4 items-center gap-1" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <span
                      key={idx}
                      className="voice-wave-bar h-full w-1 rounded-full bg-[#C6895E]"
                      style={{ animationDelay: `${idx * 0.14}s` }}
                    />
                  ))}
                </div>
                <span className="font-mono tabular-nums">
                  {recording
                    ? `正在倾听… ${Math.floor(recordSeconds / 60)}:${String(recordSeconds % 60).padStart(2, '0')}（再点结束）`
                    : '正在温柔转为文字…'}
                </span>
              </div>
            )}

            {/* Input bar matching reference layout */}
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                disabled={readOnlySample || sending}
                placeholder={
                  readOnlySample
                    ? '样例只读浏览 · 进入私密空间后可倾诉'
                    : '把今天想说的话留在这里…'
                }
                className="min-h-[44px] min-w-0 flex-1 rounded-full border border-[#E5DBCC] bg-[#FAF6EE] px-5 text-sm text-[#3E3934] placeholder-[#9B9186] focus:border-[#8DA47E] focus:outline-none"
              />

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoPick}
                className="hidden"
              />

              <button
                type="button"
                onClick={toggleRecording}
                disabled={transcribing}
                aria-label={recording ? '结束录音并转写' : '语音倾诉'}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition ${
                  recording
                    ? 'border-[#C67C5E] bg-[#C67C5E] text-white'
                    : 'border-[#E6DDD0] bg-[#FAF6EE] text-[#7A7066] hover:bg-[#EFE6D8]'
                }`}
              >
                {recording ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (readOnlySample) {
                    setNotice('样例只读模式无法上传照片。');
                    return;
                  }
                  photoInputRef.current?.click();
                }}
                aria-label="附上今日照片"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EFD6DA] bg-[#FCEEF0] text-[#B86E84] transition hover:bg-[#F7DFE3]"
              >
                <ImagePlus className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleSend}
                disabled={readOnlySample || sending || !draft.trim()}
                className="min-h-[44px] shrink-0 rounded-full bg-[#8DA47E] px-6 text-sm font-semibold text-[#FFFDF9] shadow-sm transition hover:bg-[#7A926B] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
              >
                发送
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Crisis support appears immediately if high risk detected */}
      <CrisisSupportCard visible={showCrisis} />

      {/* Card 2: 留给你的关怀信 — Exact split layout with oil-painted floral wax-seal envelope & sleeping kitten */}
      <section className="paper-card overflow-hidden rounded-[28px] p-4 md:p-5">
        <div className="grid items-stretch gap-5 lg:grid-cols-[44%_1fr]">
          <div className="overflow-hidden rounded-[22px] bg-[#FAF6EE]">
            <img
              src={assetUrl('/src/assets/images/oil_care_envelope_1797936214140.jpg')}
              alt="油画风格的蜡封信封与熟睡小猫"
              referrerPolicy="no-referrer"
              className="h-full max-h-[340px] w-full object-cover object-center lg:max-h-full"
            />
          </div>

          <div className="flex flex-col justify-between px-1 py-2 md:px-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-diary text-2xl font-semibold text-[#3E3934]">
                  留给你的关怀信
                </h2>
                <p className="font-latin mt-0.5 text-xs uppercase tracking-[0.18em] text-[#8A7F74]">
                  letters from the snow house
                </p>
              </div>
              <span className="rounded-full border border-[#E6DDD0] bg-[#FAF6EE] px-3.5 py-1 text-xs text-[#6B6259] tabular-nums">
                共 {careLetters.length} 封
              </span>
            </div>

            {activeLetter ? (
              <div
                onClick={() => {
                  if (!activeLetter.isRead) onMarkLetterRead(activeLetter.id);
                }}
                className="mt-5 flex-1 rounded-2xl border border-[#EDE3D4] bg-[#FAF6EE]/80 p-6"
              >
                <h3 className="font-diary text-lg font-semibold text-[#3E3934]">
                  {activeLetter.title}
                </h3>
                <p className="mt-1 font-mono text-xs tabular-nums text-[#8A7F74]">
                  {activeLetter.triggerDateKey}
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span>连续三日低落关怀触发</span>
                </p>
                <p className="font-diary mt-4 text-sm leading-8 text-[#463F38]">
                  {activeLetter.body}
                </p>
                <p className="font-diary mt-5 text-right text-xs text-[#7C7268]">
                  —— 暖绿雪屋的小栖
                </p>

                {careLetters.length > 1 && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E6DDD0] pt-3">
                    {careLetters.map((l, idx) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setActiveLetterIdx(idx)}
                        className={`rounded-full px-3 py-1 text-xs transition ${
                          idx === activeLetterIdx
                            ? 'bg-[#8DA47E] text-[#FFFDF9]'
                            : 'bg-[#FFFDF8] text-[#6B6259] hover:bg-[#EFE6D8]'
                        }`}
                      >
                        {l.triggerDateKey.slice(5)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 flex flex-1 items-center rounded-2xl bg-[#FAF6EE]/80 p-6 text-sm text-[#7C7268]">
                当你连续三个自然日心绪偏低（≤ 4.0）时，小栖会在这里为你留下一封温热的信。
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
