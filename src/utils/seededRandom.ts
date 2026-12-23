import type { Category } from '../types';

// Fixed local-timezone epoch: 2026-01-01 = Puzzle #1
const EPOCH_YEAR = 2026;
const EPOCH_MONTH = 0; // 0-indexed January
const EPOCH_DAY = 1;

/**
 * Formats a Date into a local YYYY-MM-DD key so Daily resets at local midnight.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Calculates sequential puzzle number (#1, #2, ...) relative to 2026-01-01 in local time.
 */
export function getPuzzleNumber(date: Date = new Date()): number {
  const epochUtc = Date.UTC(EPOCH_YEAR, EPOCH_MONTH, EPOCH_DAY);
  const localUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((localUtc - epochUtc) / 86400000);
  return Math.max(1, diffDays + 1);
}

/**
 * Formats remaining time until local midnight as HH:MM:SS.
 */
export function getMidnightCountdown(now: Date = new Date()): string {
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const totalSec = Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/**
 * FNV-1a 32-bit string hash for deterministic PRNG seeding.
 */
function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Mulberry32 deterministic PRNG returning values in [0, 1).
 */
export function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically shuffles a category's word pool using Mulberry32 seeded by
 * (categoryId + cycleIndex) so every category has its own unique daily sequence
 * and never repeats a word until the entire category pool has been exhausted.
 */
export function getDailyWordForCategory(category: Category, puzzleNumber: number): string {
  const pool = category.words;
  const cycleIndex = Math.floor((puzzleNumber - 1) / pool.length);
  const slotIndex = (puzzleNumber - 1) % pool.length;

  const seed = hashString(`relay-grid::${category.id}::cycle-${cycleIndex}`);
  const rand = createMulberry32(seed);
  const shuffled = [...pool];

  // Fisher-Yates shuffle
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled[slotIndex];
}

export function getRandomPracticeWord(category: Category, exclude = ''): string {
  const pool = category.words;
  if (pool.length <= 1) return pool[0];
  let word = pool[Math.floor(Math.random() * pool.length)];
  if (word === exclude) {
    word = pool[(pool.indexOf(word) + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length];
  }
  return word;
}
