import type { CareLetter, DiaryEntry } from '../types';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateKey: string, delta: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

/**
 * Pure function calculating consecutive 3-calendar-day low mood triggers (moodScore <= 4.0).
 * - Missing day breaks streak AND resets cooldown.
 * - Triggers strictly once per streak.
 * - After triggering, requires 2 consecutive recorded non-low days (> 4.0) to reset cooldown.
 */
export function computeCareLetterTriggers(
  entries: Array<{ dateKey: string; moodScore: number }>,
): Array<{ triggerDateKey: string; streakDays: [string, string, string] }> {
  const sorted = [...entries].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  const results: Array<{ triggerDateKey: string; streakDays: [string, string, string] }> = [];
  let lowStreak: string[] = [];
  let nonLowRecoveryStreak = 0;
  let inCooldown = false;
  let prevDateKey: string | null = null;

  for (const entry of sorted) {
    const isConsecutive = prevDateKey !== null && entry.dateKey === addDays(prevDateKey, 1);

    if (!isConsecutive) {
      lowStreak = [];
      nonLowRecoveryStreak = 0;
      inCooldown = false;
    }

    if (entry.moodScore <= 4.0) {
      nonLowRecoveryStreak = 0;
      if (!inCooldown) {
        lowStreak.push(entry.dateKey);
        if (lowStreak.length === 3) {
          results.push({
            triggerDateKey: entry.dateKey,
            streakDays: [lowStreak[0], lowStreak[1], lowStreak[2]],
          });
          inCooldown = true;
          lowStreak = [];
        }
      }
    } else {
      lowStreak = [];
      if (inCooldown) {
        nonLowRecoveryStreak += 1;
        if (nonLowRecoveryStreak >= 2) {
          inCooldown = false;
          nonLowRecoveryStreak = 0;
        }
      }
    }

    prevDateKey = entry.dateKey;
  }

  return results;
}

export function syncCareLetters(
  diaries: DiaryEntry[],
  existingLetters: CareLetter[],
): CareLetter[] {
  const triggers = computeCareLetterTriggers(diaries);
  const existingMap = new Map(existingLetters.map((l) => [l.triggerDateKey, l]));

  return triggers.map((t) => {
    const prev = existingMap.get(t.triggerDateKey);
    if (prev) return prev;
    return {
      id: `letter-${t.triggerDateKey}`,
      triggerDateKey: t.triggerDateKey,
      streakDays: t.streakDays,
      title: '雪夜窗边的一封小信',
      body: '小栖注意到这三天风好像有点大，你留下的句子都带着沉甸甸的疲惫。不用急着立刻好起来，今晚在暖绿屋里烤烤火、早点盖好被子就好。如果一个人实在扛得太辛苦，也可以给信任的朋友打个电话，或者随时拨打全国统一心理援助热线 12356，有专业而温和的人愿意听你说。',
      isRead: false,
      createdAt: `${t.triggerDateKey}T23:30:00.000Z`,
    };
  });
}
