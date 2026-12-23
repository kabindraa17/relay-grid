import type { EvaluatedRow } from '../types';
import { WORD_LENGTH } from './evaluateGuess';

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th'];

export interface HardModeCheck {
  valid: boolean;
  reason?: string;
}

/**
 * Strict Hard Mode validation with Column 1 Relay Conflict resolution:
 * 1. Every Teal ('correct') letter discovered in Columns 2–5 (indices 1..4) MUST stay
 *    in that exact column in all subsequent guesses.
 * 2. Column 1 Conflict Rule: If Column 1 was previously Teal, the Relay Lock STILL takes
 *    precedence on Column 1 so the player can never be soft-locked!
 * 3. Every Amber ('present') letter (respecting multiplicity across Teal+Amber per row)
 *    must appear somewhere in subsequent guesses.
 */
export function validateHardModeGuess(guess: string, previousRows: EvaluatedRow[]): HardModeCheck {
  if (previousRows.length === 0) return { valid: true };

  const g = guess.toUpperCase();

  // Rule 1: Exact position locks for Columns 2–5 (skip index 0 due to Relay Lock precedence)
  for (const row of previousRows) {
    for (let col = 1; col < WORD_LENGTH; col++) {
      if (row.statuses[col] === 'correct' && g[col] !== row.word[col]) {
        return {
          valid: false,
          reason: `${ORDINALS[col]} letter must be ${row.word[col]}`
        };
      }
    }
  }

  // Rule 2: Required letters from Amber ('present') clues (and non-Col-1 Teal clues).
  // Compute minimum required count per letter across any single prior row's matched tiles
  // (excluding a Col 1 Teal tile when Col 1 is forced to a different Relay letter).
  const minRequired: Record<string, number> = {};
  for (const row of previousRows) {
    const rowCounts: Record<string, number> = {};
    for (let col = 0; col < WORD_LENGTH; col++) {
      const status = row.statuses[col];
      if (status === 'present') {
        const ch = row.word[col];
        rowCounts[ch] = (rowCounts[ch] ?? 0) + 1;
      } else if (status === 'correct' && col > 0) {
        const ch = row.word[col];
        rowCounts[ch] = (rowCounts[ch] ?? 0) + 1;
      }
    }
    for (const [ch, count] of Object.entries(rowCounts)) {
      if (count > (minRequired[ch] ?? 0)) {
        minRequired[ch] = count;
      }
    }
  }

  const guessCounts: Record<string, number> = {};
  for (const ch of g) {
    guessCounts[ch] = (guessCounts[ch] ?? 0) + 1;
  }

  for (const [ch, needed] of Object.entries(minRequired)) {
    const actual = guessCounts[ch] ?? 0;
    if (actual < needed) {
      return {
        valid: false,
        reason: needed > 1 ? `Guess must contain ${needed} ${ch}'s` : `Guess must contain ${ch}`
      };
    }
  }

  return { valid: true };
}
