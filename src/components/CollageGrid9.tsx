import { useRef, useState, type ChangeEvent } from 'react';
import { Download, Grid3X3, ImagePlus, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import {
  COLLAGE_META,
  type CollageMotif,
  type CollageTileRecord,
  type DiaryEntry,
  type ScrapbookSlot,
} from '../types';
import { stripExifAndResize } from '../lib/imageUtils';
import {
  CHALK_THEME_BACKDROPS,
  ChalkArtScenes,
  CRAYON_DRAWING_ITEMS,
} from './ChalkArtScenes';

interface CollageGrid9Props {
  tiles: Record<CollageMotif, CollageTileRecord>;
  diaries: DiaryEntry[];
  onSaveSlot: (
    motif: CollageMotif,
    slotIndex: number,
    note: string,
    photoDataUrl: string | null,
    stampMotif?: CollageMotif,
  ) => void;
  onSaveAccentMotifs: (motif: CollageMotif, accentMotifs: CollageMotif[]) => void;
  onOpenDiary: (entry: DiaryEntry) => void;
  onExportBackup: () => void;
}

/** 6 empty Polaroid/letter slot positions arranged organically around the glowing wax-crayon drawing */
const SCRAPBOOK_ANCHORS: Array<{ className: string; rotate: string }> = [
  { className: 'lg:left-[4%] lg:top-[11%]', rotate: 'lg:-rotate-2' },
  { className: 'lg:left-[2%] lg:top-[42%]', rotate: 'lg:rotate-2' },
  { className: 'lg:left-[6%] lg:top-[72%]', rotate: 'lg:-rotate-1' },
  { className: 'lg:right-[4%] lg:top-[11%]', rotate: 'lg:rotate-2' },
  { className: 'lg:right-[2%] lg:top-[42%]', rotate: 'lg:-rotate-2' },
  { className: 'lg:right-[6%] lg:top-[72%]', rotate: 'lg:rotate-1' },
];

const ACCENT_POSITIONS = [
  'left-[26%] top-[14%] -rotate-6',
  'right-[26%] bottom-[14%] rotate-6',
  'left-[28%] bottom-[16%] rotate-3',
];

export function CollageGrid9({
  tiles,
  diaries,
  onSaveSlot,
  onSaveAccentMotifs,
  onOpenDiary,
  onExportBackup,
}: CollageGrid9Props) {
  const [selectedMotif, setSelectedMotif] = useState<CollageMotif>('branch');
  const [overviewMode, setOverviewMode] = useState(true);
  const [replayKey, setReplayKey] = useState(0);
  const [accentPickerOpen, setAccentPickerOpen] = useState(false);

  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [draftPhoto, setDraftPhoto] = useState<string | null>(null);
  const [draftStamp, setDraftStamp] = useState<CollageMotif | undefined>(undefined);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const activeMeta = COLLAGE_META.find((m) => m.motif === selectedMotif) || COLLAGE_META[0];
  const activeTile = tiles[selectedMotif];
  const activeBackdrop = CHALK_THEME_BACKDROPS[selectedMotif];
  const activeAccents = activeTile?.accentMotifs || [];

  const slots: ScrapbookSlot[] =
    activeTile?.slots && activeTile.slots.length === 6
      ? activeTile.slots
      : Array.from({ length: 6 }, (_, i) => ({ slotIndex: i, note: '', photoDataUrl: null }));

  const linkedDiaries = diaries.filter(
    (d) => d.collageMotif === selectedMotif || d.extraMotifs?.includes(selectedMotif),
  );

  function openSlotEditor(slotIndex: number) {
    const slot = slots[slotIndex] || { slotIndex, note: '', photoDataUrl: null };
    setEditingSlot(slotIndex);
    setDraftNote(slot.note || '');
    setDraftPhoto(slot.photoDataUrl || null);
    setDraftStamp(slot.stampMotif);
    setPhotoError(null);
  }

  function toggleAccentMotif(m: CollageMotif) {
    if (m === selectedMotif) return;
    if (activeAccents.includes(m)) {
      onSaveAccentMotifs(
        selectedMotif,
        activeAccents.filter((x) => x !== m),
      );
    } else if (activeAccents.length < 3) {
      onSaveAccentMotifs(selectedMotif, [...activeAccents, m]);
    } else {
      onSaveAccentMotifs(selectedMotif, [...activeAccents.slice(1), m]);
    }
    setReplayKey((k) => k + 1);
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const cleanUrl = await stripExifAndResize(file, 1080, 0.84);
      setDraftPhoto(cleanUrl);
      setPhotoError(null);
    } catch {
      setPhotoError('图片读取失败，换一张尝试吧。');
    } finally {
      e.target.value = '';
    }
  }

  return (
    <div className="scene-enter space-y-5">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOverviewMode(true);
              setAccentPickerOpen(false);
              setReplayKey((k) => k + 1);
            }}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition whitespace-nowrap ${
              overviewMode
                ? 'border-[#B9CCA9] bg-[#E8F0E1] text-[#3B5233] shadow-sm'
                : 'border-[#E6DDD0] bg-[#FFFDF8] text-[#6B6259] hover:bg-[#F5EFE3]'
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>九宫格总览</span>
          </button>

          {!overviewMode && (
            <div className="flex flex-wrap items-center gap-1.5">
              {COLLAGE_META.map((meta) => {
                const active = selectedMotif === meta.motif;
                return (
                  <button
                    key={meta.motif}
                    type="button"
                    onClick={() => {
                      setSelectedMotif(meta.motif);
                      setAccentPickerOpen(false);
                      setReplayKey((k) => k + 1);
                    }}
                    className={`min-h-[32px] rounded-full border px-3 text-xs transition whitespace-nowrap ${
                      active
                        ? 'border-[#E3B8C8] bg-[#FCEEF2] font-medium text-[#7A4A5B]'
                        : 'border-[#E6DDD0] bg-[#FFFDF8] text-[#6B6259] hover:bg-[#F5EFE3]'
                    }`}
                  >
                    {meta.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!overviewMode && (
            <button
              type="button"
              onClick={() => setAccentPickerOpen((v) => !v)}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 text-xs transition whitespace-nowrap ${
                accentPickerOpen
                  ? 'border-[#E3B8C8] bg-[#FCEEF2] font-medium text-[#7A4A5B]'
                  : 'border-[#E2D6C5] bg-[#FFFDF8] text-[#544B42] hover:bg-[#F3ECE0]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>叠加绘画物品 ({activeAccents.length}/3)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#E2D6C5] bg-[#FFFDF8] px-3.5 text-xs text-[#544B42] transition hover:bg-[#F3ECE0] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>重播绘画过程</span>
          </button>
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#E2D6C5] bg-[#FFFDF8] px-3.5 text-xs text-[#544B42] transition hover:bg-[#F3ECE0] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>导出备份</span>
          </button>
        </div>
      </div>

      {/* Expandable multi-motif wax-crayon stamp picker bar */}
      {!overviewMode && accentPickerOpen && (
        <div className="paper-card rounded-2xl p-4">
          <p className="mb-3 text-xs text-[#5E544B]">
            挑选最多 3 个其他蜡笔绘画物品，一起动态画在这幅回忆画布上：
          </p>
          <div className="flex flex-wrap gap-2">
            {CRAYON_DRAWING_ITEMS.filter((it) => it.motif !== selectedMotif).map((item) => {
              const chosen = activeAccents.includes(item.motif);
              const bg = CHALK_THEME_BACKDROPS[item.motif];
              return (
                <button
                  key={item.motif}
                  type="button"
                  onClick={() => toggleAccentMotif(item.motif)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition ${
                    chosen
                      ? 'border-[#8DA47E] bg-[#EAF2E4] font-medium text-[#3B5233] shadow-sm'
                      : 'border-[#E6DDD0] bg-[#FFFDF8] text-[#5E544B] hover:bg-[#F5EFE3]'
                  }`}
                >
                  <span
                    className="crayon-grain inline-flex h-6 w-6 items-center justify-center overflow-hidden rounded-full"
                    style={{ background: bg.gradient }}
                  >
                    <ChalkArtScenes
                      motif={item.motif}
                      staticMode
                      showNotes={false}
                      className="h-5 w-5"
                    />
                  </span>
                  <span>{item.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {overviewMode ? (
        /* 3x3 Dreamy Glowing Wax-Crayon Collage Grid matching IMG_5436 — clean & empty for the user! */
        <section className="paper-card rounded-[28px] p-4 md:p-6">
          <div
            key={`grid-${replayKey}`}
            className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {COLLAGE_META.map((meta) => {
              const bg = CHALK_THEME_BACKDROPS[meta.motif];
              const tile = tiles[meta.motif];
              const filledSlots = (tile?.slots || []).filter(
                (s) => Boolean(s.photoDataUrl || s.note?.trim()),
              );
              const linkedCount = diaries.filter(
                (d) => d.collageMotif === meta.motif || d.extraMotifs?.includes(meta.motif),
              ).length;

              return (
                <button
                  key={meta.motif}
                  type="button"
                  onClick={() => {
                    setSelectedMotif(meta.motif);
                    setOverviewMode(false);
                    setReplayKey((k) => k + 1);
                  }}
                  style={{ background: bg.gradient, color: bg.textColor }}
                  className="crayon-grain group relative flex aspect-[4/4.35] w-full flex-col justify-between overflow-hidden rounded-[22px] p-4 text-left shadow-[0_10px_26px_rgba(45,42,48,0.14)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(45,42,48,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8DA47E]"
                >
                  {/* Top poetic caption just like IMG_5436 */}
                  <div className="relative z-20 flex items-start justify-between gap-2">
                    <span className="font-storybook text-xs opacity-90">
                      {meta.englishCaption}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums opacity-75">
                      {filledSlots.length + linkedCount > 0
                        ? `${filledSlots.length + linkedCount}`
                        : '+'}
                    </span>
                  </div>

                  {/* Animated wax-crayon tree, flower, cat, firework, cake, cone, fountain, rose */}
                  <div className="absolute inset-0 flex items-center justify-center p-2">
                    <ChalkArtScenes motif={meta.motif} className="h-full w-full" />
                  </div>

                  {/* Tiny user-uploaded polaroids blooming directly onto the overview card */}
                  {filledSlots.slice(0, 3).map((s, si) => (
                    <div
                      key={s.slotIndex}
                      className={`polaroid-card absolute z-20 w-16 rounded-lg p-1 ${
                        si === 0
                          ? 'left-4 top-16 -rotate-6'
                          : si === 1
                            ? 'right-4 top-20 rotate-6'
                            : 'bottom-12 left-5 rotate-3'
                      }`}
                    >
                      {s.photoDataUrl ? (
                        <img
                          src={s.photoDataUrl}
                          alt={s.note || meta.title}
                          className="aspect-square w-full rounded object-cover"
                        />
                      ) : (
                        <p className="font-diary line-clamp-2 text-[9px] leading-3 text-[#3C3732]">
                          {s.note}
                        </p>
                      )}
                    </div>
                  ))}

                  {/* Bottom title */}
                  <div className="relative z-20 flex items-end justify-between">
                    <h3 className="font-diary text-base font-semibold drop-shadow-sm">
                      {meta.title}
                    </h3>
                    <span className="text-[11px] opacity-80 transition group-hover:translate-x-0.5">
                      动态展开 →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-center text-xs text-[#7C7268]">
            所有手帐绘画印记均采用蜡笔手绘质感并已留空；点击任意一格观看动态绘画过程，也可叠加多个绘画物品记录回忆。
          </p>
        </section>
      ) : (
        /* Expanded interactive single-theme canvas with dynamic drawing & 6 empty user slots + optional accent stamps */
        <section
          className="crayon-grain relative overflow-hidden rounded-[28px] p-5 shadow-[0_18px_46px_rgba(40,42,48,0.18)] md:p-8"
          style={{ background: activeBackdrop.gradient, color: activeBackdrop.textColor }}
        >
          <div
            key={`canvas-${selectedMotif}-${replayKey}`}
            className="relative z-10 mx-auto min-h-[520px] max-w-5xl lg:min-h-[600px]"
          >
            {/* Top caption */}
            <div className="relative z-20 flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-storybook text-base opacity-90">
                {activeMeta.englishCaption}
              </p>
              <h2 className="font-diary text-2xl font-semibold">{activeMeta.title}</h2>
            </div>

            {/* Central animated wax-crayon artwork */}
            <div className="mx-auto mt-2 flex max-w-[520px] items-center justify-center lg:absolute lg:inset-0 lg:m-auto">
              <ChalkArtScenes motif={selectedMotif} className="aspect-square w-full" />
            </div>

            {/* User-chosen secondary floating wax-crayon stamps */}
            {activeAccents.map((m, ai) => (
              <div
                key={`accent-${m}`}
                aria-hidden="true"
                className={`pointer-events-none absolute z-10 hidden h-28 w-28 opacity-85 lg:block ${ACCENT_POSITIONS[ai] || ''}`}
              >
                <ChalkArtScenes motif={m} showNotes={false} className="h-full w-full" />
              </div>
            ))}

            {/* 6 empty-by-default floating user Polaroid / letter slots */}
            <div className="relative z-20 mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-0 lg:block lg:h-[520px]">
              {slots.map((slot, idx) => {
                const anchor = SCRAPBOOK_ANCHORS[idx];
                const hasContent = Boolean(slot.photoDataUrl || slot.note?.trim() || slot.stampMotif);

                return (
                  <button
                    key={slot.slotIndex}
                    type="button"
                    onClick={() => openSlotEditor(slot.slotIndex)}
                    className={`group flex flex-col items-center justify-center transition duration-200 hover:z-30 hover:-translate-y-1 lg:absolute lg:w-[166px] ${anchor.className} ${anchor.rotate} ${
                      hasContent
                        ? 'polaroid-card relative rounded-2xl p-2 text-[#3C3732]'
                        : 'min-h-[112px] rounded-2xl border border-dashed border-white/55 bg-white/10 px-3 py-5 text-center backdrop-blur-[3px] hover:border-white hover:bg-white/20'
                    }`}
                  >
                    {hasContent ? (
                      <>
                        {slot.photoDataUrl && (
                          <div className="mb-1.5 aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4ECE0]">
                            <img
                              src={slot.photoDataUrl}
                              alt={slot.note || '我的照片'}
                              className="h-full w-full object-cover object-center"
                            />
                          </div>
                        )}
                        {slot.stampMotif && (
                          <div
                            className="crayon-grain mb-1 flex h-10 w-10 items-center justify-center overflow-hidden rounded-full shadow-sm"
                            style={{ background: CHALK_THEME_BACKDROPS[slot.stampMotif].gradient }}
                          >
                            <ChalkArtScenes
                              motif={slot.stampMotif}
                              staticMode
                              showNotes={false}
                              className="h-9 w-9"
                            />
                          </div>
                        )}
                        <p className="font-diary line-clamp-2 w-full text-center text-[11px] leading-4 text-[#3C3732]">
                          {slot.note || '已放记忆'}
                        </p>
                      </>
                    ) : (
                      <>
                        <span className="text-xl font-light text-white/85">+</span>
                        <span className="mt-1 text-[11px] text-white/85">放照片 / 写句话</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Linked user-written diaries */}
          {linkedDiaries.length > 0 && (
            <div className="relative z-20 mt-6 flex flex-wrap items-center justify-center gap-2 border-t border-white/20 pt-4">
              <span className="text-xs opacity-80">你归入这里的手记：</span>
              {linkedDiaries.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onOpenDiary(d)}
                  className="rounded-full border border-white/35 bg-white/15 px-3.5 py-1 text-xs backdrop-blur-sm transition hover:bg-white/25"
                >
                  {d.dateKey.slice(5)} · {d.title}
                </button>
              ))}
            </div>
          )}

          <p className="relative z-20 mt-5 text-center text-xs opacity-80">
            点击虚线框添加你的照片、蜡笔印记或一句话 · collected along the way
          </p>
        </section>
      )}

      {/* User slot editor modal with optional wax-crayon mini stamp picker */}
      {editingSlot !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3C3732]/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`编辑 ${activeMeta.title} 第 ${editingSlot + 1} 格`}
          onClick={() => setEditingSlot(null)}
        >
          <div
            className="paper-texture max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[28px] border border-[#E6DDD0] p-6 text-[#3C3732] shadow-2xl md:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E6DDD0] pb-4">
              <div>
                <p className="font-storybook text-xs text-[#7A7066]">
                  {activeMeta.englishCaption}
                </p>
                <h3 className="font-diary mt-0.5 text-xl font-semibold text-[#3C3732]">
                  {activeMeta.title} · 贴入我的记忆
                </h3>
              </div>
              <button
                type="button"
                aria-label="关闭弹窗"
                onClick={() => setEditingSlot(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#7C7268] hover:bg-[#EFE6D8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              {draftPhoto ? (
                <div className="relative overflow-hidden rounded-2xl bg-[#F4ECE0]">
                  <img
                    src={draftPhoto}
                    alt="预览照片"
                    className="max-h-[200px] w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="移除照片"
                    onClick={() => setDraftPhoto(null)}
                    className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#3C3732]/70 text-white hover:bg-[#3C3732]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex min-h-[108px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D3C5B2] bg-[#FFFDF8] text-xs text-[#6B6259] transition hover:border-[#8DA47E] hover:bg-[#F7F2E8]"
                >
                  <ImagePlus className="h-5 w-5 text-[#8DA47E]" />
                  <span>上传我的照片（自动移除 EXIF/GPS）</span>
                </button>
              )}

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              {photoError && <p className="mt-2 text-xs text-[#B5654D]">{photoError}</p>}
            </div>

            {/* Optional mini wax-crayon stamp picker */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-[#5A5149]">盖一枚蜡笔印记（可选）</span>
                {draftStamp && (
                  <button
                    type="button"
                    onClick={() => setDraftStamp(undefined)}
                    className="text-[11px] text-[#8A7F74] underline"
                  >
                    清除
                  </button>
                )}
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {CRAYON_DRAWING_ITEMS.map((item) => {
                  const chosen = draftStamp === item.motif;
                  const bg = CHALK_THEME_BACKDROPS[item.motif];
                  return (
                    <button
                      key={item.motif}
                      type="button"
                      onClick={() => setDraftStamp(chosen ? undefined : item.motif)}
                      style={{ background: bg.gradient }}
                      title={item.title}
                      className={`crayon-grain flex aspect-square items-center justify-center overflow-hidden rounded-xl p-1 transition ${
                        chosen ? 'ring-2 ring-[#8DA47E] ring-offset-1 scale-105' : 'opacity-72 hover:opacity-100'
                      }`}
                    >
                      <ChalkArtScenes
                        motif={item.motif}
                        staticMode
                        showNotes={false}
                        className="h-full w-full"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="slot-note" className="block text-xs font-medium text-[#5A5149]">
                写封信或一句话
              </label>
              <textarea
                id="slot-note"
                rows={3}
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="只记录你真正想留下的瞬间…"
                className="font-diary mt-2 w-full rounded-2xl border border-[#DFD4C4] bg-[#FFFDF9] p-4 text-sm leading-7 text-[#3C3732] focus:border-[#8DA47E] focus:outline-none"
              />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="min-h-[38px] rounded-full px-4 text-xs text-[#6B6259] hover:bg-[#EFE6D8]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveSlot(selectedMotif, editingSlot, draftNote.trim(), draftPhoto, draftStamp);
                  setEditingSlot(null);
                }}
                className="min-h-[38px] rounded-full bg-[#8DA47E] px-5 text-xs font-semibold text-[#FFFDF9] hover:bg-[#7A926B]"
              >
                保存到这一格
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
