import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChevronLeft, ChevronRight, Feather, Repeat2, RotateCcw, X } from 'lucide-react';
import {
  EMOTION_COLORS,
  type CollageMotif,
  type DiaryEntry,
  type EmotionLabel,
} from '../types';
import { addDays } from '../lib/careLetter';
import { buildMonthTreeSummary, buildWeekTreeSummary, getAvailableMonths } from '../lib/moodTree';
import { assetUrl } from '../lib/publicUrl';
import {
  CHALK_THEME_BACKDROPS,
  ChalkArtScenes,
  CRAYON_DRAWING_ITEMS,
} from './ChalkArtScenes';

interface MoodGardenViewProps {
  diaries: DiaryEntry[];
  todayKey: string;
  onSelectDay: (dateKey: string) => void;
  onSaveQuickDiary: (entry: DiaryEntry) => void;
}

interface DayPoint {
  dateKey: string;
  shortDate: string;
  moodScore: number | null;
  title?: string;
  topEmotion?: string;
}

const EMOTION_OPTIONS: EmotionLabel[] = [
  '平静',
  '喜悦',
  '感激',
  '疲惫',
  '低落',
  '焦虑',
  '孤独',
  '愤怒',
];

const DEFAULT_SCORE_BY_EMOTION: Record<EmotionLabel, number> = {
  喜悦: 8.5,
  感激: 8.2,
  平静: 7.2,
  疲惫: 4.2,
  焦虑: 3.9,
  孤独: 3.6,
  低落: 3.2,
  愤怒: 3.5,
};

const MOTIF_BY_EMOTION: Record<EmotionLabel, CollageMotif> = {
  喜悦: 'firework',
  感激: 'bouquet',
  平静: 'branch',
  疲惫: 'xmas',
  低落: 'rose',
  焦虑: 'fountain',
  孤独: 'catstar',
  愤怒: 'cone',
};

const WEEK_CANOPY_POSITIONS = [
  { left: '22%', top: '42%' },
  { left: '34%', top: '24%' },
  { left: '50%', top: '14%' },
  { left: '68%', top: '24%' },
  { left: '78%', top: '42%' },
  { left: '36%', top: '54%' },
  { left: '64%', top: '54%' },
];

export function MoodGardenView({
  diaries,
  todayKey,
  onSelectDay,
  onSaveQuickDiary,
}: MoodGardenViewProps) {
  const [treeMode, setTreeMode] = useState<'week' | 'month'>('week');
  const [chartMode, setChartMode] = useState<'chart' | 'table'>('chart');
  const [replayKey, setReplayKey] = useState(0);
  const [hoveredLeafKey, setHoveredLeafKey] = useState<string | null>(null);

  const [quickOpen, setQuickOpen] = useState(false);
  const [quickEmotion, setQuickEmotion] = useState<EmotionLabel>('平静');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickContent, setQuickContent] = useState('');
  const [quickMotifs, setQuickMotifs] = useState<CollageMotif[]>(['branch']);
  const [previewMotif, setPreviewMotif] = useState<CollageMotif>('branch');
  const [stampReplayKey, setStampReplayKey] = useState(0);

  const months = useMemo(() => getAvailableMonths(diaries, todayKey), [diaries, todayKey]);
  const [monthIdx, setMonthIdx] = useState(0);
  const selectedMonthKey =
    months[Math.min(monthIdx, Math.max(0, months.length - 1))] || todayKey.slice(0, 7);

  const week = useMemo(() => buildWeekTreeSummary(todayKey, diaries), [todayKey, diaries]);
  const month = useMemo(
    () => buildMonthTreeSummary(selectedMonthKey, diaries),
    [selectedMonthKey, diaries],
  );

  const activeLeaves = treeMode === 'week' ? week.leaves : month.leaves;
  const hoveredLeaf = activeLeaves.find((l) => l.dateKey === hoveredLeafKey) || null;
  const recordedCountTotal = diaries.length;

  const series: DayPoint[] = useMemo(() => {
    const byDate = new Map(diaries.map((d) => [d.dateKey, d]));
    const rows: DayPoint[] = [];
    for (let i = 29; i >= 0; i--) {
      const dateKey = addDays(todayKey, -i);
      const hit = byDate.get(dateKey);
      rows.push({
        dateKey,
        shortDate: dateKey.slice(5),
        moodScore: hit ? hit.moodScore : null,
        title: hit?.title,
        topEmotion: hit?.emotions[0]?.label,
      });
    }
    return rows;
  }, [diaries, todayKey]);

  const recordedRows = useMemo(
    () => [...series].filter((p) => p.moodScore !== null).reverse(),
    [series],
  );

  function toggleQuickMotif(m: CollageMotif) {
    setQuickMotifs((prev) => {
      if (prev.includes(m)) {
        return prev.length > 1 ? prev.filter((x) => x !== m) : prev;
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), m];
      }
      return [...prev, m];
    });
  }

  function handleQuickPlant() {
    const content = quickContent.trim();
    if (!content) return;
    const score = DEFAULT_SCORE_BY_EMOTION[quickEmotion];
    const title = quickTitle.trim().slice(0, 14) || `${todayKey.slice(5)} · ${quickEmotion}`;
    const chosenPrimary = quickMotifs[0] || MOTIF_BY_EMOTION[quickEmotion];
    const chosenExtras = quickMotifs.slice(1);
    const entry: DiaryEntry = {
      id: `user-${todayKey}-${Date.now()}`,
      dateKey: todayKey,
      title,
      content,
      keywords: [quickEmotion, '手帐绘画'],
      interpretation: `今天心里主要落着「${quickEmotion}」。`,
      comfortNote: '谢谢你把真实的心情种进花园里，这棵树会替你好好记着。',
      microAdvice: '明天也欢迎回来给它浇一点水。',
      emotions: [{ label: quickEmotion, intensity: Math.round(score) }],
      moodScore: score,
      isLowMood: score <= 4.0,
      needsComfort: score <= 4.0,
      riskLevel: 'none',
      collageMotif: chosenPrimary,
      extraMotifs: chosenExtras.length > 0 ? chosenExtras : undefined,
      createdAt: new Date().toISOString(),
    };
    onSaveQuickDiary(entry);
    setQuickTitle('');
    setQuickContent('');
    setQuickMotifs(['branch']);
    setQuickOpen(false);
    setReplayKey((k) => k + 1);
  }

  return (
    <div className="scene-enter space-y-7">
      {/* Card 1: Animated growing chalk-oil Mood Tree carrying ONLY the user's real records */}
      <section className="paper-card rounded-[28px] p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE6D8] pb-4">
          <div>
            <h1 className="font-diary text-2xl font-semibold text-[#3C3732]">
              心情树 · 随你生长
            </h1>
            <p className="mt-1 text-xs text-[#786F66]">
              这里没有预设的多余记录；你每写下一篇心情，树冠就会新长出一片叶与一朵花。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#8DA47E] px-4 text-xs font-semibold text-[#FFFDF9] shadow-sm transition hover:bg-[#7A926B] whitespace-nowrap"
            >
              <Feather className="h-3.5 w-3.5" />
              <span>种下今天</span>
            </button>

            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-[#FAF6EE] px-3.5 text-xs text-[#5E544B] transition hover:bg-[#EFE6D8] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>重播生长</span>
            </button>

            <div className="flex items-center gap-1 rounded-full border border-[#E6DDD0] bg-[#FAF6EE] p-1">
              <button
                type="button"
                onClick={() => {
                  setTreeMode('week');
                  setReplayKey((k) => k + 1);
                }}
                className={`min-h-[28px] rounded-full px-3 text-xs font-medium transition whitespace-nowrap ${
                  treeMode === 'week'
                    ? 'bg-[#F8DFE5] text-[#6B3F4F]'
                    : 'text-[#6B6259] hover:text-[#3E3934]'
                }`}
              >
                本周
              </button>
              <button
                type="button"
                onClick={() => {
                  setTreeMode('month');
                  setReplayKey((k) => k + 1);
                }}
                className={`min-h-[28px] rounded-full px-3 text-xs font-medium transition whitespace-nowrap ${
                  treeMode === 'month'
                    ? 'bg-[#F8DFE5] text-[#6B3F4F]'
                    : 'text-[#6B6259] hover:text-[#3E3934]'
                }`}
              >
                本月
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-[1.12fr_0.88fr]">
          {/* Dreamy oil-meadow + animated chalk-drawn growing tree */}
          <div className="flex flex-col">
            <div className="crayon-grain relative aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-[#3E6743] shadow-[0_14px_34px_rgba(52,86,56,0.2)]">
              {/* Ethereal soft-focus oil-painting meadow & bunny/cat base */}
              <img
                src={assetUrl('/src/assets/images/oil_mood_tree_1797936214119.jpg')}
                alt="油画风梦幻花园草地"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-28 blur-[0.5px]"
              />
              {/* Reference IMG_5436 mossy sage-green translucent atmospheric glaze */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#3E6942]/70 via-[#547B52]/58 to-[#315235]/82" />

              {/* Animated hand-drawn chalk tree & flowers */}
              <div
                key={`tree-${treeMode}-${replayKey}-${recordedCountTotal}`}
                className="relative z-10 h-full w-full"
              >
                <ChalkArtScenes motif="branch" className="h-full w-full" />

                {/* Floating glowing leaves/flowers ONLY for the user's real diaries */}
                {treeMode === 'week'
                  ? week.leaves.map((leaf, idx) => {
                      const pos = WEEK_CANOPY_POSITIONS[idx];
                      if (!leaf.hasRecord) {
                        return (
                          <button
                            key={leaf.dateKey}
                            type="button"
                            onClick={() => setQuickOpen(true)}
                            title={`${leaf.dateKey} · 留白枝节点（点击种下心情）`}
                            onMouseEnter={() => setHoveredLeafKey(leaf.dateKey)}
                            onMouseLeave={() => setHoveredLeafKey(null)}
                            style={{ left: pos.left, top: pos.top }}
                            className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/55 bg-white/5 transition hover:border-white hover:bg-white/20"
                          />
                        );
                      }
                      const color = EMOTION_COLORS[leaf.topEmotion || '平静'];
                      return (
                        <button
                          key={leaf.dateKey}
                          type="button"
                          onMouseEnter={() => setHoveredLeafKey(leaf.dateKey)}
                          onMouseLeave={() => setHoveredLeafKey(null)}
                          onClick={() => onSelectDay(leaf.dateKey)}
                          style={{
                            left: pos.left,
                            top: pos.top,
                            backgroundColor: color,
                            animationDelay: `${idx * 0.4}s`,
                          }}
                          className="leaf-glow group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-xl border border-white/90 px-2.5 py-1.5 text-[11px] font-medium text-[#2E2A25] shadow-[0_6px_18px_rgba(255,244,196,0.55)] transition hover:z-20 hover:scale-110"
                        >
                          <span className="font-diary max-w-[84px] truncate leading-tight">
                            {leaf.title}
                          </span>
                        </button>
                      );
                    })
                  : month.leaves
                      .filter((l) => l.hasRecord)
                      .map((leaf, idx, arr) => {
                        const angle = idx * 2.39996;
                        const r = 8 + Math.sqrt((idx + 1) / Math.max(1, arr.length)) * 22;
                        const leftPct = 50 + Math.cos(angle) * r * 1.15;
                        const topPct = 36 + Math.sin(angle) * r * 0.72;
                        const color = EMOTION_COLORS[leaf.topEmotion || '平静'];
                        return (
                          <button
                            key={leaf.dateKey}
                            type="button"
                            aria-label={`${leaf.dateKey} ${leaf.title}`}
                            onMouseEnter={() => setHoveredLeafKey(leaf.dateKey)}
                            onMouseLeave={() => setHoveredLeafKey(null)}
                            onClick={() => onSelectDay(leaf.dateKey)}
                            style={{
                              left: `${leftPct}%`,
                              top: `${topPct}%`,
                              backgroundColor: color,
                              animationDelay: `${(idx % 6) * 0.35}s`,
                            }}
                            className="leaf-glow absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FFFDF8] shadow-[0_0_14px_rgba(255,244,196,0.85)] transition hover:scale-125"
                          />
                        );
                      })}
              </div>

              {/* Empty state poetic whisper */}
              {recordedCountTotal === 0 && (
                <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex justify-center px-4">
                  <p className="font-diary rounded-full bg-[#243D28]/60 px-4 py-1.5 text-xs text-[#F5F9EE] backdrop-blur-sm">
                    这棵树正安静等待你的第一篇记录
                  </p>
                </div>
              )}
            </div>

            <div className="mt-2.5 min-h-[22px] text-center text-xs text-[#786F66]">
              {hoveredLeaf ? (
                hoveredLeaf.hasRecord ? (
                  <span>
                    <span className="font-mono tabular-nums">{hoveredLeaf.dateKey}</span> ·{' '}
                    <strong className="font-medium text-[#3C3732]">{hoveredLeaf.title}</strong> ·{' '}
                    {hoveredLeaf.topEmotion}
                  </span>
                ) : (
                  <span>
                    <span className="font-mono tabular-nums">{hoveredLeaf.dateKey}</span> ·
                    留白枝节点（点击可写下这一天）
                  </span>
                )
              ) : (
                <span>
                  {recordedCountTotal > 0
                    ? '点击树冠上属于你的发光叶片，打开当天的完整手记'
                    : '点击任意空心节点或右上角「种下今天」，长出第一片叶'}
                </span>
              )}
            </div>
          </div>

          {/* Right clean cream summary panel */}
          <div className="flex flex-col justify-between space-y-5">
            {treeMode === 'month' && months.length > 1 && (
              <div className="flex items-center justify-end gap-1 text-xs text-[#6B6259]">
                <button
                  type="button"
                  aria-label="上一个月"
                  disabled={monthIdx >= months.length - 1}
                  onClick={() => setMonthIdx((i) => Math.min(months.length - 1, i + 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#F3ECE0] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono tabular-nums">{selectedMonthKey}</span>
                <button
                  type="button"
                  aria-label="下一个月"
                  disabled={monthIdx <= 0}
                  onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#F3ECE0] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {treeMode === 'month' ? (
              <>
                <div className="rounded-2xl border border-[#EDE3D4] bg-[#FAF6EE]/88 p-5">
                  <p className="font-diary text-sm leading-7 text-[#433C36]">
                    {month.monthlyLetter}
                  </p>
                  <p className="mt-2 font-mono text-xs tabular-nums text-[#8A7F74]">
                    已亲手记录 {month.recordedCount} / {month.daysInMonth} 天
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-medium text-[#5A5149]">主导情绪分布</h3>
                  {month.emotionDistribution.length === 0 ? (
                    <p className="rounded-xl bg-[#FAF6EE]/70 px-4 py-5 text-center text-xs text-[#8C8277]">
                      还没有你的情绪记录，等你亲手种下第一朵花。
                    </p>
                  ) : (
                    month.emotionDistribution.slice(0, 5).map((item) => (
                      <div key={item.label} className="flex items-center gap-3 text-xs">
                        <span className="w-9 text-[#3C3732]">{item.label}</span>
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F1EADE]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.max(8, Math.round(item.ratio * 100))}%`,
                              backgroundColor: EMOTION_COLORS[item.label],
                            }}
                          />
                        </div>
                        <span className="w-10 text-right font-mono tabular-nums text-[#6B6259]">
                          {Math.round(item.ratio * 100)}%
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {month.topKeywords.length > 0 && (
                  <div className="border-t border-[#EFE6D8] pt-4 text-xs text-[#6B6259]">
                    <span className="font-medium text-[#5A5149]">关键词：</span>
                    <span>{month.topKeywords.join(' · ')}</span>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="rounded-2xl border border-[#EDE3D4] bg-[#FAF6EE]/88 p-5">
                  <p className="font-diary text-sm leading-7 text-[#433C36]">
                    {week.weeklyLetter}
                  </p>
                  <p className="mt-2 font-mono text-xs tabular-nums text-[#8A7F74]">
                    已记录 {week.recordedCount} / 7 天
                    {week.avgScore !== null ? ` · 均分 ${week.avgScore}` : ''}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="mb-2 text-xs font-medium text-[#5A5149]">本周枝节点</h3>
                  {week.leaves.map((leaf) => (
                    <button
                      key={leaf.dateKey}
                      type="button"
                      onClick={() =>
                        leaf.hasRecord ? onSelectDay(leaf.dateKey) : setQuickOpen(true)
                      }
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition hover:bg-[#FAF6EE]"
                    >
                      <span className="font-mono tabular-nums text-[#7C7268]">
                        {leaf.dateKey.slice(5)}
                      </span>
                      <span className="mx-3 flex-1 truncate font-diary text-[#3C3732]">
                        {leaf.hasRecord ? leaf.title : '留白日 · 等你记录'}
                      </span>
                      <span className="text-[#6B6259]">
                        {leaf.hasRecord ? leaf.topEmotion : '—'}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Card 1.5: 手帐绘画印记 — interactive wax-crayon style gallery matching IMG_5436 */}
      <section className="paper-card rounded-[28px] p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE6D8] pb-4">
          <div>
            <h2 className="font-diary text-xl font-semibold text-[#3C3732]">
              手帐绘画印记 · 蜡笔动态绘出
            </h2>
            <p className="mt-0.5 text-xs text-[#786F66]">
              点击任意绘画物品观看它一笔一笔动态画出的过程；写手记时也可一次挑选多枚一起记载回忆。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStampReplayKey((k) => k + 1)}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-[#FAF6EE] px-3.5 text-xs text-[#5E544B] transition hover:bg-[#EFE6D8] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>重播绘画过程</span>
          </button>
        </div>

        <div className="mt-5 grid items-center gap-5 md:grid-cols-[270px_1fr]">
          {/* Live animated crayon preview stage */}
          <div
            key={`preview-${previewMotif}-${stampReplayKey}`}
            style={{
              background: CHALK_THEME_BACKDROPS[previewMotif].gradient,
              color: CHALK_THEME_BACKDROPS[previewMotif].textColor,
            }}
            className="crayon-grain mx-auto aspect-square w-full max-w-[270px] overflow-hidden rounded-[22px] p-2.5 shadow-[0_12px_28px_rgba(40,42,50,0.18)]"
          >
            <ChalkArtScenes motif={previewMotif} className="relative z-10 h-full w-full" />
          </div>

          {/* 9 selectable wax-crayon drawing items */}
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-3">
            {CRAYON_DRAWING_ITEMS.map((item) => {
              const active = previewMotif === item.motif;
              const bg = CHALK_THEME_BACKDROPS[item.motif];
              return (
                <button
                  key={item.motif}
                  type="button"
                  onClick={() => {
                    setPreviewMotif(item.motif);
                    setStampReplayKey((k) => k + 1);
                  }}
                  style={{ background: bg.gradient, color: bg.textColor }}
                  className={`crayon-grain group relative flex flex-col items-center justify-between overflow-hidden rounded-2xl p-2 text-center transition ${
                    active
                      ? 'ring-2 ring-[#8DA47E] ring-offset-2 shadow-md'
                      : 'opacity-88 hover:-translate-y-0.5 hover:opacity-100'
                  }`}
                >
                  <div className="relative z-10 h-16 w-16 sm:h-[74px] sm:w-[74px]">
                    <ChalkArtScenes
                      motif={item.motif}
                      staticMode
                      showNotes={false}
                      className="h-full w-full"
                    />
                  </div>
                  <span className="font-diary relative z-10 mt-1 text-xs font-medium">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Card 2: Dreamy starry emotional curve (purely reflects user's own entries) */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#4A7078] p-6 text-[#F8F4EA] shadow-[0_16px_40px_rgba(62,90,98,0.22)] md:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_22%_18%,rgba(168,205,212,0.4),transparent_55%),radial-gradient(ellipse_at_82%_75%,rgba(232,192,202,0.24),transparent_60%)]"
        />

        <div className="relative z-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-diary text-2xl font-semibold text-[#FFFDF8]">
                情绪起伏曲线
              </h2>
              <p className="mt-1 text-xs text-[#E4EFF1]/85">
                仅绘制你亲手留下的心情分值；未记录的日子自然留空，不补虚构值。
              </p>
            </div>

            <button
              type="button"
              onClick={() => setChartMode((m) => (m === 'chart' ? 'table' : 'chart'))}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/45 bg-[#FFFDF8]/18 px-4 text-xs font-medium text-[#FFFDF8] backdrop-blur-sm transition hover:bg-[#FFFDF8]/28 whitespace-nowrap shrink-0"
            >
              <Repeat2 className="h-3.5 w-3.5" />
              <span>{chartMode === 'chart' ? '切换为数据图表' : '切换回曲线图'}</span>
            </button>
          </div>

          {chartMode === 'chart' ? (
            <div className="relative mt-6 h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 18, right: 18, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 5" stroke="rgba(255,253,248,0.16)" />
                  <XAxis
                    dataKey="shortDate"
                    tick={{ fontSize: 11, fill: 'rgba(255,253,248,0.82)' }}
                    axisLine={{ stroke: 'rgba(255,253,248,0.28)' }}
                    tickLine={false}
                    interval={4}
                  />
                  <YAxis
                    domain={[1, 10]}
                    ticks={[2, 4, 6, 8, 10]}
                    tick={{ fontSize: 11, fill: 'rgba(255,253,248,0.82)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine
                    y={4}
                    stroke="#F4D39B"
                    strokeDasharray="6 6"
                    label={{
                      value: '4.0 低落线',
                      position: 'insideTopRight',
                      fill: '#F7E3BE',
                      fontSize: 11,
                    }}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const p = payload[0].payload as DayPoint;
                      if (p.moodScore === null) return null;
                      return (
                        <div className="rounded-xl border border-[#E6DDD0] bg-[#FFFDF8] px-3.5 py-2.5 text-xs text-[#3C3732] shadow-lg">
                          <div className="font-mono tabular-nums text-[#7C7268]">
                            {p.dateKey} · {p.topEmotion} · {p.moodScore.toFixed(1)}
                          </div>
                          <div className="font-diary mt-1 font-semibold">{p.title}</div>
                        </div>
                      );
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="moodScore"
                    connectNulls={false}
                    stroke="#FFF4CC"
                    strokeWidth={2.6}
                    isAnimationActive={false}
                    dot={(props) => {
                      const { cx, cy, payload } = props as {
                        cx?: number;
                        cy?: number;
                        payload?: DayPoint;
                      };
                      if (
                        cx === undefined ||
                        cy === undefined ||
                        !payload ||
                        payload.moodScore === null
                      ) {
                        return <g key={`empty-${payload?.dateKey}`} />;
                      }
                      const isLow = payload.moodScore <= 4.0;
                      return (
                        <circle
                          key={payload.dateKey}
                          cx={cx}
                          cy={cy}
                          r={5.5}
                          fill={isLow ? '#E3A486' : '#FFF4CC'}
                          stroke="#3E5D66"
                          strokeWidth={1.5}
                          className="cursor-pointer"
                          onClick={() => onSelectDay(payload.dateKey)}
                        />
                      );
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>

              {recordedRows.length === 0 && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <p className="font-diary rounded-full bg-[#2E4D54]/55 px-5 py-2 text-xs text-[#F5FAFB] backdrop-blur-sm">
                    曲线正在留白，等你种下第一篇心情后缓缓亮起
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-2xl bg-[#FFFDF8] text-[#3C3732]">
              <table className="w-full min-w-[440px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EDE3D4] text-xs text-[#7C7268]">
                    <th className="px-4 py-3 font-medium">日期</th>
                    <th className="px-4 py-3 font-medium">手记标题</th>
                    <th className="px-4 py-3 font-medium">主导情绪</th>
                    <th className="px-4 py-3 text-right font-medium">分值</th>
                  </tr>
                </thead>
                <tbody>
                  {recordedRows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-xs text-[#8C8277]">
                        暂时还没有属于你的记录。
                      </td>
                    </tr>
                  ) : (
                    recordedRows.map((row) => (
                      <tr
                        key={row.dateKey}
                        onClick={() => onSelectDay(row.dateKey)}
                        className="cursor-pointer border-b border-[#F2EAE0] transition hover:bg-[#FAF6EE]"
                      >
                        <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#6B6259]">
                          {row.dateKey}
                        </td>
                        <td className="font-diary px-4 py-3 font-medium">{row.title}</td>
                        <td className="px-4 py-3 text-xs text-[#6B6259]">{row.topEmotion}</td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                          {row.moodScore?.toFixed(1)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Quick gentle "种下今天" diary composer modal */}
      {quickOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3C3732]/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="种下今天的心情"
          onClick={() => setQuickOpen(false)}
        >
          <div
            className="paper-texture max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[28px] border border-[#E6DDD0] p-6 text-[#3C3732] shadow-2xl md:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E6DDD0] pb-4">
              <div>
                <p className="font-mono text-xs tabular-nums text-[#7C7268]">{todayKey}</p>
                <h3 className="font-diary mt-0.5 text-xl font-semibold text-[#3C3732]">
                  在树上种下今天
                </h3>
              </div>
              <button
                type="button"
                aria-label="关闭"
                onClick={() => setQuickOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#7C7268] hover:bg-[#EFE6D8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              <p className="mb-2 text-xs font-medium text-[#5A5149]">此刻靠近哪一种心情</p>
              <div className="flex flex-wrap gap-2">
                {EMOTION_OPTIONS.map((emo) => {
                  const active = quickEmotion === emo;
                  return (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => {
                        setQuickEmotion(emo);
                        const suggested = MOTIF_BY_EMOTION[emo];
                        setQuickMotifs((prev) =>
                          prev.length === 1 && prev[0] === MOTIF_BY_EMOTION[quickEmotion]
                            ? [suggested]
                            : prev,
                        );
                      }}
                      className={`rounded-full border px-3.5 py-1.5 text-xs transition ${
                        active
                          ? 'border-[#8DA47E] bg-[#8DA47E] text-white'
                          : 'border-[#E6DDD0] bg-[#FFFDF8] text-[#5E544B] hover:bg-[#F3ECE0]'
                      }`}
                    >
                      {emo}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multi-select wax-crayon drawing stamp picker (1-4 items) */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-medium text-[#5A5149]">
                  选择手帐绘画印记（可多选 1–4 个物品）
                </p>
                <span className="font-mono text-[11px] tabular-nums text-[#8A7F74]">
                  已选 {quickMotifs.length}/4
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CRAYON_DRAWING_ITEMS.map((item) => {
                  const selected = quickMotifs.includes(item.motif);
                  const bg = CHALK_THEME_BACKDROPS[item.motif];
                  return (
                    <button
                      key={item.motif}
                      type="button"
                      onClick={() => toggleQuickMotif(item.motif)}
                      style={{ background: bg.gradient, color: bg.textColor }}
                      className={`crayon-grain relative flex flex-col items-center overflow-hidden rounded-xl p-1.5 text-center transition ${
                        selected
                          ? 'ring-2 ring-[#8DA47E] ring-offset-1 shadow-md scale-[1.02]'
                          : 'opacity-72 hover:opacity-100'
                      }`}
                    >
                      <div className="relative z-10 h-11 w-11">
                        <ChalkArtScenes
                          motif={item.motif}
                          staticMode={!selected}
                          showNotes={false}
                          className="h-full w-full"
                        />
                      </div>
                      <span className="relative z-10 mt-0.5 text-[10px] font-medium">
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="quick-title" className="block text-xs font-medium text-[#5A5149]">
                小标题（可选）
              </label>
              <input
                id="quick-title"
                type="text"
                maxLength={14}
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="不超过 14 个字"
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#DFD4C4] bg-[#FFFDF9] px-4 text-sm focus:border-[#8DA47E] focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="quick-content" className="block text-xs font-medium text-[#5A5149]">
                写给今天的一段话
              </label>
              <textarea
                id="quick-content"
                rows={3}
                value={quickContent}
                onChange={(e) => setQuickContent(e.target.value)}
                placeholder="哪怕只有一句话，树枝与蜡笔都会为你记下…"
                className="font-diary mt-1.5 w-full rounded-2xl border border-[#DFD4C4] bg-[#FFFDF9] p-4 text-sm leading-7 focus:border-[#8DA47E] focus:outline-none"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setQuickOpen(false)}
                className="min-h-[38px] rounded-full px-4 text-xs text-[#6B6259] hover:bg-[#EFE6D8]"
              >
                取消
              </button>
              <button
                type="button"
                disabled={!quickContent.trim()}
                onClick={handleQuickPlant}
                className="min-h-[38px] rounded-full bg-[#8DA47E] px-5 text-xs font-semibold text-white transition hover:bg-[#7A926B] disabled:opacity-45"
              >
                挂上树梢
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
