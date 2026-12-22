import {
  COLLAGE_META,
  type CollageMotif,
  type CollageTileRecord,
  type GardenState,
} from '../types';
import { getTodayKey } from './careLetter';

export function buildEmptyCollageTiles(): Record<CollageMotif, CollageTileRecord> {
  const tiles = {} as Record<CollageMotif, CollageTileRecord>;
  for (const m of COLLAGE_META) {
    tiles[m.motif] = {
      motif: m.motif,
      title: m.title,
      englishCaption: m.englishCaption,
      note: '',
      photoDataUrl: null,
      slots: Array.from({ length: 6 }, (_, i) => ({
        slotIndex: i,
        note: '',
        photoDataUrl: null,
      })),
    };
  }
  return tiles;
}

/**
 * Clean empty personal garden — zero fabricated mood entries, zero fake photos, zero fake letters.
 * Every leaf, flower, curve dot, and scrapbook frame is saved exclusively for the user's real memories.
 */
export function createEmptyGardenState(email = 'my-garden@qiyi.app'): GardenState {
  const today = getTodayKey();
  return {
    email,
    isSampleMode: false,
    ambientMuted: true,
    autoSealEnabled: true,
    chatTurns: [
      {
        id: 'welcome-xiaoqi',
        dateKey: today,
        role: 'xiaoqi',
        inputType: 'assistant',
        content: '外面飘着轻雪，暖绿小屋的灯已经亮好了。这片花园还是干净的土壤，随时把今天的小心事告诉我，让第一片叶子慢慢长出来吧。',
        createdAt: `${today}T20:00:00.000Z`,
      },
    ],
    diaries: [],
    careLetters: [],
    collageTiles: buildEmptyCollageTiles(),
  };
}
