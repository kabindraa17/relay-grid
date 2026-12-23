export type LetterStatus = 'correct' | 'present' | 'absent';

export type GameMode = 'daily' | 'endless' | 'practice' | 'tutorial';

export type GameStatus = 'playing' | 'won' | 'lost';

export type CategoryId =
  | 'daily-mix'
  | 'animals'
  | 'food'
  | 'science'
  | 'tech'
  | 'sports'
  | 'entertainment'
  | 'geography'
  | 'nature'
  | 'history'
  | 'books'
  | 'health'
  | 'business'
  | 'art'
  | 'home'
  | 'vehicles'
  | 'emotions'
  | 'pop-culture';

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  emoji: string;
  icon: string;
  accent: string;
  description: string;
  words: string[];
}

export interface EvaluatedRow {
  word: string;
  statuses: LetterStatus[];
  usedChainBreak: boolean;
}

export interface SavedRoundState {
  dateKey: string;
  categoryId: CategoryId;
  mode: GameMode;
  target: string;
  rows: EvaluatedRow[];
  status: GameStatus;
  hardMode: boolean;
  chainBreaksLeft: number;
  chainBreakActive: boolean;
  /** In Endless Mode, carries the final letter of the previous solved word into Row 1 Col 1. */
  carryLetter?: string | null;
  endlessStreak?: number;
  score: number;
  recordedStats: boolean;
}

export interface StatBucket {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  distribution: [number, number, number, number, number, number];
  bestScore: number;
  lastCompletedDate: string | null;
}

export interface StatsStore {
  overall: StatBucket;
  byCategory: Partial<Record<CategoryId, StatBucket>>;
  bestEndlessChain?: number;
}

export interface AppSettings {
  muted: boolean;
  colorblind: boolean;
  hardModeDefault: boolean;
}
