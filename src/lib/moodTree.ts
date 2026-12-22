import type {
  DiaryEntry,
  EmotionLabel,
  MonthTreeSummary,
  TreeLeafNode,
  WeekTreeSummary,
} from '../types';
import { addDays } from './careLetter';

export function buildWeekTreeSummary(
  endDateKey: string,
  diaries: DiaryEntry[],
): WeekTreeSummary {
  const startDateKey = addDays(endDateKey, -6);
  const byDate = new Map(diaries.map((d) => [d.dateKey, d]));

  const leaves: TreeLeafNode[] = [];
  const emotionCounter = new Map<EmotionLabel, number>();
  const keywordCounter = new Map<string, number>();
  let scoreSum = 0;
  let recordedCount = 0;

  for (let i = 0; i < 7; i++) {
    const dateKey = addDays(startDateKey, i);
    const hit = byDate.get(dateKey);
    if (!hit) {
      leaves.push({ dateKey, hasRecord: false });
      continue;
    }
    const topEmotion = hit.emotions[0]?.label || '平静';
    emotionCounter.set(topEmotion, (emotionCounter.get(topEmotion) || 0) + 1);
    hit.keywords.forEach((k) => keywordCounter.set(k, (keywordCounter.get(k) || 0) + 1));
    scoreSum += hit.moodScore;
    recordedCount += 1;

    leaves.push({
      dateKey,
      hasRecord: true,
      title: hit.title,
      topEmotion,
      moodScore: hit.moodScore,
    });
  }

  const dominantEmotion: EmotionLabel | '静谧留白' =
    [...emotionCounter.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '静谧留白';
  const topKeywords = [...keywordCounter.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k]) => k);
  const avgScore = recordedCount > 0 ? Number((scoreSum / recordedCount).toFixed(1)) : null;

  const weeklyLetter =
    recordedCount === 0
      ? '这一周枝桠还在安静呼吸，等你随时把某一天轻轻挂上来。'
      : `这七天里树枝新抽出 ${recordedCount} 枚叶片，主色调落在「${dominantEmotion}」。${
          avgScore !== null && avgScore <= 4.5
            ? '风有点冷的日子也辛苦你了，未挂叶的空节点也在替你留出喘息的空间。'
            : '那些不起眼的小热茶、路灯和晚风，正悄悄把这棵小树养得更舒展。'
        }`;

  return {
    periodKey: `${startDateKey}~${endDateKey}`,
    startDateKey,
    endDateKey,
    recordedCount,
    leaves,
    dominantEmotion,
    topKeywords,
    avgScore,
    weeklyLetter,
  };
}

export function buildMonthTreeSummary(
  monthKey: string,
  diaries: DiaryEntry[],
): MonthTreeSummary {
  const [year, month] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const byDate = new Map(diaries.map((d) => [d.dateKey, d]));

  const leaves: TreeLeafNode[] = [];
  const emotionCounter = new Map<EmotionLabel, number>();
  const keywordCounter = new Map<string, number>();
  let highlightDay: MonthTreeSummary['highlightDay'] = null;
  let lowValleyDay: MonthTreeSummary['lowValleyDay'] = null;
  let recordedCount = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${monthKey}-${String(day).padStart(2, '0')}`;
    const hit = byDate.get(dateKey);
    if (!hit) {
      leaves.push({ dateKey, hasRecord: false });
      continue;
    }

    const topEmotion = hit.emotions[0]?.label || '平静';
    emotionCounter.set(topEmotion, (emotionCounter.get(topEmotion) || 0) + 1);
    hit.keywords.forEach((k) => keywordCounter.set(k, (keywordCounter.get(k) || 0) + 1));
    recordedCount += 1;

    if (!highlightDay || hit.moodScore > highlightDay.moodScore) {
      highlightDay = { dateKey, title: hit.title, moodScore: hit.moodScore };
    }
    if (!lowValleyDay || hit.moodScore < lowValleyDay.moodScore) {
      lowValleyDay = { dateKey, title: hit.title, moodScore: hit.moodScore };
    }

    leaves.push({
      dateKey,
      hasRecord: true,
      title: hit.title,
      topEmotion,
      moodScore: hit.moodScore,
    });
  }

  const emotionDistribution = [...emotionCounter.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({
      label,
      count,
      ratio: recordedCount > 0 ? Number((count / recordedCount).toFixed(2)) : 0,
    }));

  const topKeywords = [...keywordCounter.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([k]) => k);

  const monthlyLetter =
    recordedCount === 0
      ? `${monthKey} 的花园还是一片松软的土壤，等第一片叶落下来。`
      : `${monthKey} 一共长出了 ${recordedCount} 枚枝叶。${
          highlightDay ? `高光落在 ${highlightDay.dateKey.slice(5)}「${highlightDay.title}」，` : ''
        }${lowValleyDay ? `而 ${lowValleyDay.dateKey.slice(5)} 的「${lowValleyDay.title}」也被好好抱住了。` : ''}`;

  return {
    periodKey: monthKey,
    daysInMonth,
    recordedCount,
    leaves,
    emotionDistribution,
    highlightDay,
    lowValleyDay,
    topKeywords,
    monthlyLetter,
  };
}

export function getAvailableMonths(diaries: DiaryEntry[], currentDateKey: string): string[] {
  const set = new Set<string>([currentDateKey.slice(0, 7)]);
  diaries.forEach((d) => set.add(d.dateKey.slice(0, 7)));
  return [...set].sort((a, b) => b.localeCompare(a));
}
