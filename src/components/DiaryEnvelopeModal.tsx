import { useState } from 'react';
import { Download, Palette, RotateCcw, X } from 'lucide-react';
import { EMOTION_COLORS, type CollageMotif, type DiaryEntry } from '../types';
import { downloadShareCard, SHARE_CARD_THEMES } from '../lib/shareCard';
import { assetUrl } from '../lib/publicUrl';
import {
  CHALK_THEME_BACKDROPS,
  ChalkArtScenes,
  CRAYON_DRAWING_ITEMS,
} from './ChalkArtScenes';
import { CrisisSupportCard } from './CrisisSupportCard';

interface DiaryEnvelopeModalProps {
  entry: DiaryEntry | null;
  onClose: () => void;
}

export function DiaryEnvelopeModal({ entry, onClose }: DiaryEnvelopeModalProps) {
  const [themeIndex, setThemeIndex] = useState(0);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [replayKey, setReplayKey] = useState(0);

  if (!entry) return null;

  const isHighRisk = entry.riskLevel === 'high';
  const activeTheme = SHARE_CARD_THEMES[themeIndex % SHARE_CARD_THEMES.length];

  const motifList: CollageMotif[] = Array.from(
    new Set([entry.collageMotif, ...(entry.extraMotifs || [])]),
  );

  function handleDownload() {
    if (!entry) return;
    const ok = downloadShareCard(entry, themeIndex);
    if (!ok) {
      setShareMsg('包含需重点关照情绪的手记不开放默认分享卡生成，仅留存给你自己。');
    } else {
      setShareMsg(`已为你下载「${activeTheme.name}」1080×1350 纪念卡。`);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E3934]/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
      onClick={onClose}
    >
      <div
        className="paper-texture relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-[#E6DDD0] text-[#3E3934] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-40 w-full overflow-hidden bg-[#FAF6EE]">
          <img
            src={assetUrl('/src/assets/images/oil_care_envelope_1797936214140.jpg')}
            alt="油画风蜡封信封与小猫"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#3E3934]/68 via-[#3E3934]/18 to-transparent" />

          <button
            type="button"
            aria-label="关闭手记"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF8]/85 text-[#3E3934] shadow-sm hover:bg-[#FFFDF8]"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-[#FFFDF8]">
            <p className="font-mono text-xs tabular-nums text-[#FFFDF8]/90">
              {entry.dateKey} · 心绪分值 {entry.moodScore.toFixed(1)}
            </p>
            <h2 className="font-diary mt-1 text-2xl font-semibold">{entry.title}</h2>
          </div>
        </div>

        <div className="space-y-6 p-6 md:p-8">
          <CrisisSupportCard visible={isHighRisk} compact />

          {/* 手帐绘画印记 — animated wax-crayon showcase matching IMG_5436 */}
          <div className="rounded-2xl border border-[#EDE3D4] bg-[#FFFDF8]/90 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#4D443B]">手帐绘画印记</p>
                <p className="text-[11px] text-[#8A7F74]">
                  你为这一天选下的蜡笔绘画记忆（{motifList.length} 枚）
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[#E2D6C5] bg-[#FAF6EE] px-3 text-[11px] text-[#544B42] transition hover:bg-[#F1E8D8] whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                <span>重播绘制</span>
              </button>
            </div>

            <div
              key={`diary-stamps-${entry.id}-${replayKey}`}
              className={`grid gap-3 ${
                motifList.length === 1
                  ? 'grid-cols-1 max-w-[260px]'
                  : motifList.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-2 sm:grid-cols-3'
              }`}
            >
              {motifList.map((m) => {
                const bg = CHALK_THEME_BACKDROPS[m];
                const meta = CRAYON_DRAWING_ITEMS.find((it) => it.motif === m);
                return (
                  <div
                    key={m}
                    style={{ background: bg.gradient, color: bg.textColor }}
                    className="crayon-grain relative overflow-hidden rounded-2xl p-2 shadow-sm"
                  >
                    <div className="relative z-10 aspect-square w-full">
                      <ChalkArtScenes motif={m} showNotes={false} className="h-full w-full" />
                    </div>
                    <p className="font-diary relative z-10 mt-1 text-center text-[11px] font-medium opacity-95">
                      {meta?.title || m}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {entry.photoDataUrl && (
            <div className="polaroid-card overflow-hidden rounded-2xl p-2.5">
              <img
                src={entry.photoDataUrl}
                alt={`${entry.dateKey} 照片`}
                className="max-h-[260px] w-full rounded-xl object-cover"
              />
            </div>
          )}

          <p className="font-diary text-base leading-8 text-[#3E3934]">{entry.content}</p>

          <div className="space-y-2.5 border-t border-[#E6DDD0] pt-5">
            <p className="text-xs text-[#6B6259]">今日情绪成分（强度 1–10）</p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {entry.emotions.map((emo) => (
                <div
                  key={emo.label}
                  className="rounded-xl border border-[#EDE3D4] bg-[#FFFDF8] p-3"
                >
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-[#3E3934]">{emo.label}</span>
                    <span className="font-mono tabular-nums text-[#7C7268]">
                      {emo.intensity}/10
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F1EADE]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${emo.intensity * 10}%`,
                        backgroundColor: EMOTION_COLORS[emo.label],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs text-[#6B6259]">
            <span>今日关键词：</span>
            <span className="text-[#3E3934]">{entry.keywords.join(' · ')}</span>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#EDE3D4] bg-[#FFFDF8] p-5 text-sm leading-7 text-[#3E3934]">
            <div>
              <span className="text-xs text-[#7C7268]">情绪解读</span>
              <p className="mt-1">{entry.interpretation}</p>
            </div>
            <div className="border-t border-[#F0E7D9] pt-3.5">
              <span className="text-xs text-[#7C7268]">给今天的小安慰</span>
              <p className="font-diary mt-1">{entry.comfortNote}</p>
            </div>
            <div className="border-t border-[#F0E7D9] pt-3.5">
              <span className="text-xs text-[#7C7268]">一个微小建议</span>
              <p className="mt-1">{entry.microAdvice}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DDD0] pt-5">
            {isHighRisk ? (
              <p className="text-xs text-[#7C7268]">
                为保护你的隐私与安全，本篇手记不提供默认分享卡下载。
              </p>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setThemeIndex((i) => (i + 1) % SHARE_CARD_THEMES.length);
                    setShareMsg(null);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#E2D6C5] bg-[#FFFDF8] px-4 text-xs font-medium text-[#4A4139] transition hover:bg-[#F3ECE0] whitespace-nowrap"
                >
                  <Palette className="h-3.5 w-3.5" />
                  <span>换一个画面 · {activeTheme.name}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#8DA47E] px-5 text-xs font-semibold text-[#FFFDF9] transition hover:bg-[#7A926B] whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>下载纪念卡</span>
                </button>
              </>
            )}
          </div>

          {shareMsg && <p className="text-xs text-[#5B7352]">{shareMsg}</p>}
        </div>
      </div>
    </div>
  );
}
