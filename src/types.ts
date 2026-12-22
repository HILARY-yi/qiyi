export type EmotionLabel =
  | '喜悦'
  | '平静'
  | '感激'
  | '低落'
  | '焦虑'
  | '愤怒'
  | '疲惫'
  | '孤独';

export type RiskLevel = 'none' | 'low' | 'medium' | 'high';

export type CollageMotif =
  | 'branch'
  | 'bouquet'
  | 'catstar'
  | 'firework'
  | 'xmas'
  | 'cake'
  | 'cone'
  | 'fountain'
  | 'rose';

export interface EmotionItem {
  label: EmotionLabel;
  intensity: number; // 1 - 10
}

export interface ChatTurn {
  id: string;
  dateKey: string;
  role: 'user' | 'xiaoqi';
  inputType: 'voice_transcript' | 'text' | 'assistant';
  content: string;
  createdAt: string;
}

export interface DiaryEntry {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string; // <= 14 chars
  content: string; // 120 - 300 chars
  keywords: string[]; // 3 - 5 items
  interpretation: string;
  comfortNote: string;
  microAdvice: string;
  emotions: EmotionItem[]; // max 3, sorted desc by intensity
  moodScore: number; // 1.0 - 10.0
  isLowMood: boolean;
  needsComfort: boolean;
  riskLevel: RiskLevel;
  photoDataUrl?: string | null;
  collageMotif: CollageMotif;
  extraMotifs?: CollageMotif[];
  cardThemeIndex?: number;
  createdAt: string;
}

export interface CareLetter {
  id: string;
  triggerDateKey: string;
  streakDays: [string, string, string];
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface TreeLeafNode {
  dateKey: string;
  hasRecord: boolean;
  title?: string;
  topEmotion?: EmotionLabel;
  moodScore?: number;
}

export interface WeekTreeSummary {
  periodKey: string;
  startDateKey: string;
  endDateKey: string;
  recordedCount: number;
  leaves: TreeLeafNode[];
  dominantEmotion: EmotionLabel | '静谧留白';
  topKeywords: string[];
  avgScore: number | null;
  weeklyLetter: string;
}

export interface MonthTreeSummary {
  periodKey: string;
  daysInMonth: number;
  recordedCount: number;
  leaves: TreeLeafNode[];
  emotionDistribution: Array<{ label: EmotionLabel; count: number; ratio: number }>;
  highlightDay: { dateKey: string; title: string; moodScore: number } | null;
  lowValleyDay: { dateKey: string; title: string; moodScore: number } | null;
  topKeywords: string[];
  monthlyLetter: string;
}

export interface ScrapbookSlot {
  slotIndex: number; // 0..5
  note: string;
  photoDataUrl?: string | null;
  stampMotif?: CollageMotif;
  updatedAt?: string;
}

export interface CollageTileRecord {
  motif: CollageMotif;
  title: string;
  englishCaption: string;
  note: string;
  photoDataUrl?: string | null;
  slots?: ScrapbookSlot[];
  accentMotifs?: CollageMotif[];
  updatedAt?: string;
}

export interface GardenState {
  email: string;
  isSampleMode: boolean;
  ambientMuted: boolean;
  autoSealEnabled: boolean;
  chatTurns: ChatTurn[];
  diaries: DiaryEntry[];
  careLetters: CareLetter[];
  collageTiles: Record<CollageMotif, CollageTileRecord>;
}

export type AppStage = 'cover' | 'river' | 'sanctuary';
export type SanctuaryTab = 'gallery' | 'cabin' | 'garden';

export const EMOTION_COLORS: Record<EmotionLabel, string> = {
  喜悦: '#E8BC68',
  平静: '#8DA47E',
  感激: '#E8A8BD',
  低落: '#85A7BA',
  焦虑: '#CC8A66',
  愤怒: '#BA7E72',
  疲惫: '#9EA29A',
  孤独: '#6F8B9E',
};

export const COLLAGE_META: Array<{
  motif: CollageMotif;
  title: string;
  englishCaption: string;
  defaultNote: string;
}> = [
  {
    motif: 'branch',
    title: '回忆之树',
    englishCaption: 'the sky keeps a little bit of rain',
    defaultNote: '把那些没说完的话，折成书签夹进年轮里。',
  },
  {
    motif: 'bouquet',
    title: '温柔花束',
    englishCaption: 'a little bouquet for the good days',
    defaultNote: '留给普通日子里，突然亮起来的那一分钟。',
  },
  {
    motif: 'catstar',
    title: '生日愿望',
    englishCaption: 'i caught a star for you',
    defaultNote: '夜深的时候，连窗台上的小猫也在替你数星星。',
  },
  {
    motif: 'firework',
    title: '夏夜烟花',
    englishCaption: 'tonight the sky is full of small wishes',
    defaultNote: '有些光只停留三秒钟，却足够照亮整整一年。',
  },
  {
    motif: 'cone',
    title: '夏日甜筒',
    englishCaption: 'summer melted slowly',
    defaultNote: '把来不及吃完的阳光，好好藏进冰箱最上层。',
  },
  {
    motif: 'xmas',
    title: '初雪晨光',
    englishCaption: 'the mountain holds the morning light',
    defaultNote: '雪落下来的时候，世界自动按下了静音键。',
  },
  {
    motif: 'cake',
    title: '甜点时光',
    englishCaption: 'make a wish, keep it close',
    defaultNote: '哪怕是最累的星期三，也值得一块栗子奶油蛋糕。',
  },
  {
    motif: 'fountain',
    title: '许愿喷泉',
    englishCaption: 'a wish rises with the water',
    defaultNote: '轻轻投下一枚硬币，不求马上实现，只求有人听见。',
  },
  {
    motif: 'rose',
    title: '玻璃花房',
    englishCaption: 'one quiet wish',
    defaultNote: '把容易受伤的小心事，放进暖绿的玻璃罩里慢慢养。',
  },
];
