// Visual playable 4-step Tutorial Mode for Relay Grid.
// Secret word: EAGLE (Animals). Demonstrates Open Start, SVG Relay Lock,
// Chain-Steering, Two-Pass Duplicate Letters, and 1x Chain Break shatter.

export const TUTORIAL_TARGET = 'EAGLE';
export const TUTORIAL_CATEGORY_ID = 'animals' as const;

export interface TutorialStep {
  word: string;
  requiresChainBreak?: boolean;
  badge: string;
  instruction: string;
  visualTip: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    word: 'PLANT',
    badge: 'STEP 1 OF 4 · OPEN START & RELAY LOCK',
    instruction:
      'Row 1 is open—type PLANT and press Enter. Watch the final letter (T) lock into Column 1 of Row 2 via the relay line!',
    visualTip: 'Amber = in word, wrong spot · Slate = not in word'
  },
  {
    word: 'TABLE',
    badge: 'STEP 2 OF 4 · CHAIN-STEERING',
    instruction:
      'Row 2 is Relay-locked on 🔒 T (Backspace cannot clear it). Try TABLE to test A, L, E and steer the chain so Row 3 starts with E!',
    visualTip: 'Teal = exact spot · Last letter sets the next row'
  },
  {
    word: 'EGRET',
    badge: 'STEP 3 OF 4 · DUPLICATE LETTERS & DILEMMA',
    instruction:
      'Awesome—you found _ A _ L E and locked 🔒 E! Try EGRET to check both E’s and probe G. Notice it ends in T!',
    visualTip: 'Both E’s light up → target has two E’s!'
  },
  {
    word: 'EAGLE',
    requiresChainBreak: true,
    badge: 'STEP 4 OF 4 · SHATTER WITH CHAIN BREAK',
    instruction:
      'You know the animal is EAGLE, but Row 4 is locked on 🔒 T! Tap Chain Break (1) to shatter the lock, then submit EAGLE to win!',
    visualTip: 'Chain Break unlocks Col 1 once per game in Normal Mode'
  }
];
