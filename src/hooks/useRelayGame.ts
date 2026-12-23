import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { TUTORIAL_CATEGORY_ID, TUTORIAL_STEPS, TUTORIAL_TARGET } from '../data/tutorial';
import { hasValidContinuation, isValidGuessWord } from '../data/validGuesses';
import type {
  AppSettings,
  Category,
  CategoryId,
  EvaluatedRow,
  GameMode,
  SavedRoundState,
  StatBucket,
  StatsStore
} from '../types';
import {
  MAX_ATTEMPTS,
  WORD_LENGTH,
  buildKeyboardStatusMap,
  calculateRelayScore,
  evaluateGuess
} from '../utils/evaluateGuess';
import { validateHardModeGuess } from '../utils/hardMode';
import { getDailyWordForCategory, getRandomPracticeWord } from '../utils/seededRandom';
import { useDailyScheduler } from './useDailyScheduler';
import { readStorageJson, useLocalStorage, writeStorageJson } from './useLocalStorage';
import { useSound } from './useSound';

const STATS_KEY = 'relay_grid_stats_v1';
const SETTINGS_KEY = 'relay_grid_settings_v1';
const LAST_CATEGORY_KEY = 'relay_grid_category_v1';

function emptyBucket(): StatBucket {
  return {
    played: 0,
    won: 0,
    currentStreak: 0,
    maxStreak: 0,
    distribution: [0, 0, 0, 0, 0, 0],
    bestScore: 0,
    lastCompletedDate: null
  };
}

function roundStorageKey(dateKey: string, categoryId: CategoryId, mode: GameMode): string {
  if (mode === 'endless') {
    return `relay_grid_endless::${categoryId}`;
  }
  return `relay_grid_round::${dateKey}::${categoryId}::${mode}`;
}

function buildFreshRound({
  dateKey,
  puzzleNumber,
  category,
  mode,
  hardMode,
  excludeWord = '',
  carryLetter = null,
  endlessStreak = 0
}: {
  dateKey: string;
  puzzleNumber: number;
  category: Category;
  mode: GameMode;
  hardMode: boolean;
  excludeWord?: string;
  carryLetter?: string | null;
  endlessStreak?: number;
}): SavedRoundState {
  const target =
    mode === 'daily'
      ? getDailyWordForCategory(category, puzzleNumber)
      : getRandomPracticeWord(category, excludeWord);

  const noChainBreaks = hardMode || mode === 'endless';

  return {
    dateKey,
    categoryId: category.id,
    mode,
    target,
    rows: [],
    status: 'playing',
    hardMode,
    chainBreaksLeft: noChainBreaks ? 0 : 1,
    chainBreakActive: false,
    carryLetter: mode === 'endless' ? carryLetter : null,
    endlessStreak: mode === 'endless' ? endlessStreak : 0,
    score: 0,
    recordedStats: false
  };
}

function loadOrCreateRound({
  dateKey,
  puzzleNumber,
  category,
  mode,
  defaultHardMode
}: {
  dateKey: string;
  puzzleNumber: number;
  category: Category;
  mode: GameMode;
  defaultHardMode: boolean;
}): SavedRoundState {
  const key = roundStorageKey(dateKey, category.id, mode);
  const saved = readStorageJson<SavedRoundState | null>(key, null);
  const dateMatches = mode === 'endless' || saved?.dateKey === dateKey;
  if (
    saved &&
    dateMatches &&
    saved.categoryId === category.id &&
    saved.mode === mode &&
    typeof saved.target === 'string' &&
    saved.target.length === WORD_LENGTH
  ) {
    return saved;
  }
  return buildFreshRound({
    dateKey,
    puzzleNumber,
    category,
    mode,
    hardMode: defaultHardMode
  });
}

function deriveInitialInput(round: SavedRoundState): string {
  if (round.status !== 'playing' || round.chainBreakActive) {
    return '';
  }
  if (round.rows.length === 0) {
    return round.mode === 'endless' && round.carryLetter ? round.carryLetter : '';
  }
  const prevWord = round.rows[round.rows.length - 1].word;
  return prevWord[WORD_LENGTH - 1];
}

export function useRelayGame() {
  const schedule = useDailyScheduler();

  const [settings, setSettings] = useLocalStorage<AppSettings>(SETTINGS_KEY, {
    muted: false,
    colorblind: false,
    hardModeDefault: false
  });

  const [stats, setStats] = useLocalStorage<StatsStore>(STATS_KEY, {
    overall: emptyBucket(),
    byCategory: {}
  });

  const [categoryId, setCategoryId] = useLocalStorage<CategoryId>(LAST_CATEGORY_KEY, 'daily-mix');
  const [mode, setMode] = useState<GameMode>('daily');

  const category =
    mode === 'tutorial'
      ? CATEGORY_MAP[TUTORIAL_CATEGORY_ID]
      : CATEGORY_MAP[categoryId] ?? CATEGORIES[0];

  const [round, setRound] = useState<SavedRoundState>(() =>
    loadOrCreateRound({
      dateKey: schedule.dateKey,
      puzzleNumber: schedule.puzzleNumber,
      category,
      mode: 'daily',
      defaultHardMode: settings.hardModeDefault
    })
  );

  const [currentInput, setCurrentInput] = useState<string>(() => deriveInitialInput(round));
  const [revealingRow, setRevealingRow] = useState<number | null>(null);
  const [shakingRow, setShakingRow] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [resultTrigger, setResultTrigger] = useState(0);

  const toastTimerRef = useRef<number | null>(null);
  const sound = useSound(settings.muted);

  // Sync round whenever dateKey, categoryId, or mode changes
  useEffect(() => {
    if (mode === 'tutorial') {
      const tutRound: SavedRoundState = {
        dateKey: schedule.dateKey,
        categoryId: TUTORIAL_CATEGORY_ID,
        mode: 'tutorial',
        target: TUTORIAL_TARGET,
        rows: [],
        status: 'playing',
        hardMode: false,
        chainBreaksLeft: 1,
        chainBreakActive: false,
        score: 0,
        recordedStats: false
      };
      setRound(tutRound);
      setCurrentInput('');
      setRevealingRow(null);
      setShakingRow(null);
      setShowConfetti(false);
      return;
    }

    const loaded = loadOrCreateRound({
      dateKey: schedule.dateKey,
      puzzleNumber: schedule.puzzleNumber,
      category: CATEGORY_MAP[categoryId] ?? CATEGORIES[0],
      mode,
      defaultHardMode: settings.hardModeDefault
    });
    setRound(loaded);
    setCurrentInput(deriveInitialInput(loaded));
    setRevealingRow(null);
    setShakingRow(null);
    setShowConfetti(false);
  }, [schedule.dateKey, schedule.puzzleNumber, categoryId, mode, settings.hardModeDefault]);

  // Persist current round per (dateKey, categoryId, mode) — skip Tutorial mode
  useEffect(() => {
    if (round.mode === 'tutorial') return;
    const key = roundStorageKey(round.dateKey, round.categoryId, round.mode);
    writeStorageJson(key, round);
  }, [round]);

  const showToast = useCallback((msg: string, ms = 1950) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), ms);
  }, []);

  const triggerShake = useCallback((rowIdx: number) => {
    setShakingRow(null);
    window.requestAnimationFrame(() => {
      setShakingRow(rowIdx);
      window.setTimeout(() => setShakingRow(prev => (prev === rowIdx ? null : prev)), 400);
    });
  }, []);

  // Whether Column 1 of the active row is currently Relay-locked
  // (Rows 2-6 normally, plus Row 1 in Endless Mode when carrying over from a solved word)
  const isRowLocked =
    round.status === 'playing' &&
    !round.chainBreakActive &&
    (round.rows.length > 0 || (round.mode === 'endless' && Boolean(round.carryLetter)));

  const lockedLetter = isRowLocked
    ? round.rows.length > 0
      ? round.rows[round.rows.length - 1].word[WORD_LENGTH - 1]
      : (round.carryLetter ?? null)
    : null;

  const canToggleHardMode =
    round.mode !== 'tutorial' && round.rows.length === 0 && round.status === 'playing';

  const tutorialStep =
    round.mode === 'tutorial' && round.status === 'playing'
      ? TUTORIAL_STEPS[round.rows.length] ?? null
      : null;

  // Chain Break only unlocks after the 3rd guess (Row 4+, i.e. rows.length >= 3),
  // and is completely disabled in Hard Mode and Endless Mode (unbroken chain).
  const chainBreakUnlockedByRow = round.rows.length >= 3;

  const canUseChainBreak =
    round.status === 'playing' &&
    round.mode !== 'endless' &&
    !round.hardMode &&
    chainBreakUnlockedByRow &&
    round.chainBreaksLeft > 0 &&
    !round.chainBreakActive &&
    revealingRow === null &&
    (round.mode !== 'tutorial' || Boolean(tutorialStep?.requiresChainBreak));

  const keyboardMap = useMemo(() => buildKeyboardStatusMap(round.rows), [round.rows]);

  // Map of which categories have been completed today in Daily mode (for ✓ checkmarks)
  const dailyCompletionMap = useMemo(() => {
    const map: Partial<Record<CategoryId, 'won' | 'lost'>> = {};
    for (const cat of CATEGORIES) {
      if (cat.id === round.categoryId && round.mode === 'daily') {
        if (round.status !== 'playing') map[cat.id] = round.status;
        continue;
      }
      const saved = readStorageJson<SavedRoundState | null>(
        roundStorageKey(schedule.dateKey, cat.id, 'daily'),
        null
      );
      if (saved && saved.status !== 'playing') {
        map[cat.id] = saved.status;
      }
    }
    return map;
  }, [schedule.dateKey, round.categoryId, round.mode, round.status]);

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setSettings(prev => ({ ...prev, ...patch }));
    },
    [setSettings]
  );

  const toggleHardMode = useCallback(() => {
    if (!canToggleHardMode) {
      showToast('Can only be changed before your first guess');
      sound.playInvalid();
      return;
    }
    setRound(prev => {
      const nextHard = !prev.hardMode;
      const noBreaks = nextHard || prev.mode === 'endless';
      return {
        ...prev,
        hardMode: nextHard,
        chainBreaksLeft: noBreaks ? 0 : 1,
        chainBreakActive: false
      };
    });
    setSettings(prev => ({ ...prev, hardModeDefault: !round.hardMode }));
    sound.playKey(false);
    showToast(!round.hardMode ? '⚡ Hard Mode enabled' : 'Normal Mode enabled', 1400);
  }, [canToggleHardMode, round.hardMode, setSettings, showToast, sound]);

  const activateChainBreak = useCallback(() => {
    if (!canUseChainBreak) {
      if (round.mode === 'endless') {
        showToast('Endless Mode: the chain can never be broken!');
        sound.playInvalid();
      } else if (round.hardMode) {
        showToast('Chain Break is disabled in Hard Mode');
        sound.playInvalid();
      } else if (round.status === 'playing' && round.rows.length < 3) {
        showToast('Chain Break unlocks after your 3rd guess (Row 4+)');
        sound.playInvalid();
      }
      return;
    }
    sound.playChainBreak();
    setRound(prev => ({
      ...prev,
      chainBreaksLeft: Math.max(0, prev.chainBreaksLeft - 1),
      chainBreakActive: true
    }));
    // Clear the locked Column 1 letter so player can type any starting letter
    setCurrentInput('');
    showToast('Chain broken! Start with any letter', 1700);
  }, [canUseChainBreak, round.mode, round.hardMode, round.status, round.rows.length, showToast, sound]);

  const typeLetter = useCallback(
    (letter: string) => {
      if (round.status !== 'playing' || revealingRow !== null) return;
      const upper = letter.toUpperCase();
      if (!/^[A-Z]$/.test(upper)) return;
      setCurrentInput(prev => {
        if (prev.length >= WORD_LENGTH) return prev;
        sound.playKey(false);
        return prev + upper;
      });
    },
    [round.status, revealingRow, sound]
  );

  const backspace = useCallback(() => {
    if (round.status !== 'playing' || revealingRow !== null) return;
    setCurrentInput(prev => {
      const minLen = isRowLocked ? 1 : 0;
      if (prev.length <= minLen) return prev;
      sound.playKey(true);
      return prev.slice(0, -1);
    });
  }, [round.status, revealingRow, isRowLocked, sound]);

  const recordStats = useCallback(
    ({
      won,
      attempts,
      score,
      catId,
      dateKey
    }: {
      won: boolean;
      attempts: number;
      score: number;
      catId: CategoryId;
      dateKey: string;
    }) => {
      setStats(prev => {
        const updateBucket = (bucket: StatBucket): StatBucket => {
          const nextDist = [...bucket.distribution] as StatBucket['distribution'];
          if (won && attempts >= 1 && attempts <= MAX_ATTEMPTS) {
            nextDist[attempts - 1] += 1;
          }
          const nextStreak = won ? bucket.currentStreak + 1 : 0;
          return {
            played: bucket.played + 1,
            won: bucket.won + (won ? 1 : 0),
            currentStreak: nextStreak,
            maxStreak: Math.max(bucket.maxStreak, nextStreak),
            distribution: nextDist,
            bestScore: Math.max(bucket.bestScore, score),
            lastCompletedDate: dateKey
          };
        };

        const prevCat = prev.byCategory[catId] ?? emptyBucket();
        return {
          overall: updateBucket(prev.overall),
          byCategory: {
            ...prev.byCategory,
            [catId]: updateBucket(prevCat)
          }
        };
      });
    },
    [setStats]
  );

  const submitGuess = useCallback(() => {
    if (round.status !== 'playing' || revealingRow !== null) return;

    const rowIdx = round.rows.length;
    const guess = currentInput.toUpperCase();

    if (guess.length < WORD_LENGTH) {
      triggerShake(rowIdx);
      showToast('Not enough letters');
      sound.playInvalid();
      return;
    }

    if (isRowLocked && lockedLetter && guess[0] !== lockedLetter) {
      triggerShake(rowIdx);
      showToast(`Must start with locked letter ${lockedLetter}`);
      sound.playInvalid();
      return;
    }

    // In Guided Tutorial mode, keep the player on the curated step-by-step path
    if (round.mode === 'tutorial' && tutorialStep) {
      if (tutorialStep.requiresChainBreak && !round.chainBreakActive) {
        triggerShake(rowIdx);
        showToast('First tap Chain Break (1) to shatter the lock!', 2200);
        sound.playInvalid();
        return;
      }
      if (guess !== tutorialStep.word) {
        triggerShake(rowIdx);
        showToast(
          `For this tutorial step, try ${tutorialStep.word} (or tap Fill ${tutorialStep.word})`,
          2200
        );
        sound.playInvalid();
        return;
      }
    }

    if (!isValidGuessWord(guess)) {
      triggerShake(rowIdx);
      showToast('Not in word list');
      sound.playInvalid();
      return;
    }

    // Hard Mode strict validation (with Col 1 Relay precedence)
    if (round.hardMode) {
      const check = validateHardModeGuess(guess, round.rows);
      if (!check.valid) {
        triggerShake(rowIdx);
        showToast(check.reason ?? 'Hard Mode violation');
        sound.playInvalid();
        return;
      }
    }

    const isWinningGuess = guess === round.target;
    const isFinalRow = rowIdx === MAX_ATTEMPTS - 1;

    // Dead-End Safety Check: ensure at least one valid word starts with guess's last letter
    // unless this guess wins or is the final 6th attempt.
    if (!isWinningGuess && !isFinalRow) {
      const lastChar = guess[WORD_LENGTH - 1];
      if (!hasValidContinuation(lastChar)) {
        triggerShake(rowIdx);
        showToast(`No valid words start with ${lastChar}—try another word`, 2400);
        sound.playInvalid();
        return;
      }
    }

    const statuses = evaluateGuess(guess, round.target);
    const newRow: EvaluatedRow = {
      word: guess,
      statuses,
      usedChainBreak: round.chainBreakActive
    };

    const nextRows = [...round.rows, newRow];
    const nextStatus = isWinningGuess ? 'won' : nextRows.length >= MAX_ATTEMPTS ? 'lost' : 'playing';
    const nextScore = calculateRelayScore({
      won: isWinningGuess,
      attemptsUsed: nextRows.length,
      hardMode: round.hardMode,
      chainBreaksLeft: round.chainBreaksLeft
    });
    const nextEndlessStreak =
      round.mode === 'endless'
        ? isWinningGuess
          ? (round.endlessStreak ?? 0) + 1
          : (round.endlessStreak ?? 0)
        : 0;

    const updatedRound: SavedRoundState = {
      ...round,
      rows: nextRows,
      status: nextStatus,
      chainBreakActive: false,
      endlessStreak: nextEndlessStreak,
      score: nextScore,
      recordedStats: round.recordedStats || (nextStatus !== 'playing' && round.mode === 'daily')
    };

    setRound(updatedRound);
    setRevealingRow(rowIdx);
    setCurrentInput('');

    // Staggered flip sound effects (110ms per tile, hitting midpoint at +210ms)
    statuses.forEach((st, col) => {
      window.setTimeout(() => {
        sound.playFlip(st, col);
      }, col * 110 + 210);
    });

    const totalRevealMs = (WORD_LENGTH - 1) * 110 + 480;
    window.setTimeout(() => {
      setRevealingRow(null);

      if (nextStatus === 'playing') {
        // Snap next row's locked Column 1 letter into place
        setCurrentInput(guess[WORD_LENGTH - 1]);
        sound.playLockSnap();
      } else {
        // Record Daily stats only (Practice doesn't affect Daily streaks).
        // For Endless Mode, persist the player's Best Unbroken Chain length.
        if (round.mode === 'daily' && !round.recordedStats) {
          recordStats({
            won: isWinningGuess,
            attempts: nextRows.length,
            score: nextScore,
            catId: round.categoryId,
            dateKey: round.dateKey
          });
        } else if (round.mode === 'endless' && isWinningGuess) {
          setStats(prev => ({
            ...prev,
            bestEndlessChain: Math.max(prev.bestEndlessChain ?? 0, nextEndlessStreak)
          }));
        }

        if (isWinningGuess) {
          sound.playWin();
          setShowConfetti(true);
          window.setTimeout(() => setShowConfetti(false), 1800);
          window.setTimeout(() => setResultTrigger(n => n + 1), 720);
        } else {
          sound.playLoss();
          window.setTimeout(() => setResultTrigger(n => n + 1), 460);
        }
      }
    }, totalRevealMs);
  }, [
    round,
    revealingRow,
    currentInput,
    isRowLocked,
    lockedLetter,
    triggerShake,
    showToast,
    sound,
    recordStats
  ]);

  const fillTutorialStep = useCallback(() => {
    if (round.mode !== 'tutorial' || round.status !== 'playing' || revealingRow !== null) return;
    if (!tutorialStep) return;

    if (tutorialStep.requiresChainBreak && !round.chainBreakActive) {
      activateChainBreak();
      setCurrentInput(tutorialStep.word);
      showToast(`Chain shattered! Press ENTER to submit ${tutorialStep.word}`, 1900);
      return;
    }

    sound.playKey(false);
    setCurrentInput(tutorialStep.word);
    showToast(`Press ENTER to test ${tutorialStep.word}`, 1500);
  }, [round.mode, round.status, round.chainBreakActive, revealingRow, tutorialStep, activateChainBreak, sound, showToast]);

  const startTutorial = useCallback(() => {
    setMode('tutorial');
  }, []);

  const continueEndlessChain = useCallback(() => {
    const won = round.mode === 'endless' && round.status === 'won';
    const nextCarry = won ? round.target[WORD_LENGTH - 1] : null;
    const nextStreak = won ? (round.endlessStreak ?? 0) : 0;

    setMode('endless');
    const fresh = buildFreshRound({
      dateKey: schedule.dateKey,
      puzzleNumber: schedule.puzzleNumber,
      category,
      mode: 'endless',
      hardMode: settings.hardModeDefault,
      excludeWord: round.target,
      carryLetter: nextCarry,
      endlessStreak: nextStreak
    });
    setRound(fresh);
    setCurrentInput(nextCarry ?? '');
    setRevealingRow(null);
    setShakingRow(null);
    setShowConfetti(false);
    writeStorageJson(roundStorageKey(fresh.dateKey, fresh.categoryId, 'endless'), fresh);
    if (nextCarry) {
      sound.playLockSnap();
    }
  }, [
    round.mode,
    round.status,
    round.target,
    round.endlessStreak,
    schedule.dateKey,
    schedule.puzzleNumber,
    category,
    settings.hardModeDefault,
    sound
  ]);

  const startNewPracticeWord = useCallback(() => {
    setMode('practice');
    const fresh = buildFreshRound({
      dateKey: schedule.dateKey,
      puzzleNumber: schedule.puzzleNumber,
      category,
      mode: 'practice',
      hardMode: settings.hardModeDefault,
      excludeWord: round.target
    });
    setRound(fresh);
    setCurrentInput('');
    setRevealingRow(null);
    setShakingRow(null);
    setShowConfetti(false);
    writeStorageJson(roundStorageKey(fresh.dateKey, fresh.categoryId, 'practice'), fresh);
  }, [schedule.dateKey, schedule.puzzleNumber, category, settings.hardModeDefault, round.target]);

  const selectCategory = useCallback((nextId: CategoryId) => {
    if (mode === 'tutorial') setMode('daily');
    setCategoryId(nextId);
  }, [mode, setCategoryId]);

  const selectNextUnfinishedCategory = useCallback(() => {
    const currentIdx = CATEGORIES.findIndex(c => c.id === categoryId);
    for (let offset = 1; offset <= CATEGORIES.length; offset++) {
      const candidate = CATEGORIES[(currentIdx + offset) % CATEGORIES.length];
      if (!dailyCompletionMap[candidate.id]) {
        setMode('daily');
        setCategoryId(candidate.id);
        return;
      }
    }
    // All categories finished today — cycle to the next one
    const next = CATEGORIES[(currentIdx + 1) % CATEGORIES.length];
    setMode('daily');
    setCategoryId(next.id);
  }, [categoryId, dailyCompletionMap, setCategoryId]);

  return {
    schedule,
    settings,
    updateSettings,
    stats,
    category,
    categoryId,
    selectCategory,
    selectNextUnfinishedCategory,
    mode,
    setMode,
    round,
    currentInput,
    isRowLocked,
    lockedLetter,
    canToggleHardMode,
    toggleHardMode,
    canUseChainBreak,
    activateChainBreak,
    typeLetter,
    backspace,
    submitGuess,
    startTutorial,
    tutorialStep,
    fillTutorialStep,
    continueEndlessChain,
    startNewPracticeWord,
    revealingRow,
    shakingRow,
    toast,
    showToast,
    showConfetti,
    resultTrigger,
    keyboardMap,
    dailyCompletionMap
  };
}
