import type { Category, EvaluatedRow, GameMode, LetterStatus } from '../types';

export const WORD_LENGTH = 5;
export const MAX_ATTEMPTS = 6;

const STATUS_PRIORITY: Record<LetterStatus, number> = {
  absent: 1,
  present: 2,
  correct: 3
};

/**
 * Accurate Two-Pass Duplicate-Letter Evaluation:
 * Pass 1: Mark exact position matches ('correct' / Teal) first and decrement their
 *         remaining count in the target word.
 * Pass 2: For non-exact tiles, mark misplaced matches ('present' / Amber) only while
 *         remaining count > 0, then decrement. All others become 'absent' (Slate).
 */
export function evaluateGuess(guess: string, target: string): LetterStatus[] {
  const g = guess.toUpperCase();
  const t = target.toUpperCase();
  const statuses: LetterStatus[] = Array(WORD_LENGTH).fill('absent');
  const remaining: Record<string, number> = {};

  // Build frequency map of target letters
  for (let i = 0; i < WORD_LENGTH; i++) {
    const ch = t[i];
    remaining[ch] = (remaining[ch] ?? 0) + 1;
  }

  // Pass 1: Exact position matches take priority
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (g[i] === t[i]) {
      statuses[i] = 'correct';
      remaining[g[i]] -= 1;
    }
  }

  // Pass 2: Misplaced matches consume remaining counts only
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (statuses[i] === 'correct') continue;
    const ch = g[i];
    if ((remaining[ch] ?? 0) > 0) {
      statuses[i] = 'present';
      remaining[ch] -= 1;
    }
  }

  return statuses;
}

/**
 * Upgrades keyboard key colors using strict priority: Teal (correct) > Amber (present) > Slate (absent).
 */
export function buildKeyboardStatusMap(rows: EvaluatedRow[]): Record<string, LetterStatus> {
  const map: Record<string, LetterStatus> = {};
  for (const row of rows) {
    for (let i = 0; i < WORD_LENGTH; i++) {
      const ch = row.word[i];
      const next = row.statuses[i];
      const prev = map[ch];
      if (!prev || STATUS_PRIORITY[next] > STATUS_PRIORITY[prev]) {
        map[ch] = next;
      }
    }
  }
  return map;
}

/**
 * Relay Score calculation:
 * - Win base: 300 + (remaining guesses * 100)
 * - Unused Chain Break bonus (Normal mode): +100
 * - Hard Mode multiplier: 1.5x
 */
export function calculateRelayScore({
  won,
  attemptsUsed,
  hardMode,
  chainBreaksLeft
}: {
  won: boolean;
  attemptsUsed: number;
  hardMode: boolean;
  chainBreaksLeft: number;
}): number {
  if (!won) return 0;
  const remainingGuesses = Math.max(0, MAX_ATTEMPTS - attemptsUsed);
  const base = 300 + remainingGuesses * 100;
  const chainBonus = !hardMode && chainBreaksLeft > 0 ? 100 : 0;
  const subtotal = base + chainBonus;
  return hardMode ? Math.round(subtotal * 1.5) : subtotal;
}

/**
 * Spoiler-free emoji share grid (respects Colorblind palette when enabled).
 */
export function buildShareText({
  puzzleNumber,
  category,
  mode,
  hardMode,
  rows,
  won,
  score,
  colorblind
}: {
  puzzleNumber: number;
  category: Category;
  mode: GameMode;
  hardMode: boolean;
  rows: EvaluatedRow[];
  won: boolean;
  score: number;
  colorblind: boolean;
}): string {
  const correctEmoji = colorblind ? '🟧' : '🟩';
  const presentEmoji = colorblind ? '🟦' : '🟨';
  const absentEmoji = '⬛';

  const title =
    mode === 'daily'
      ? `Relay Grid #${puzzleNumber} • ${category.shortName} ${category.emoji}`
      : mode === 'endless'
        ? `Relay Grid (Endless ∞) • ${category.shortName} ${category.emoji}`
        : `Relay Grid (Practice) • ${category.shortName} ${category.emoji}`;

  const modeLine = `${hardMode ? '⚡ Hard Mode' : 'Normal Mode'} — ${won ? rows.length : 'X'}/${MAX_ATTEMPTS}${won ? ` (${score} pts)` : ''}`;

  const gridLines = rows.map((row, idx) => {
    const prefix = idx === 0 ? '' : row.usedChainBreak ? '⛓️‍💥' : '↳';
    const squares = row.statuses
      .map(s => (s === 'correct' ? correctEmoji : s === 'present' ? presentEmoji : absentEmoji))
      .join('');
    return `${prefix}${squares}`;
  });

  return `${title}\n${modeLine}\n${gridLines.join('\n')}\nhttps://kabindraa17.github.io/relay-grid/`;
}
