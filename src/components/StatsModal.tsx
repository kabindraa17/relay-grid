import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Clock, Copy, Flame, Infinity as InfinityIcon, RotateCcw, Trophy, X, Zap } from 'lucide-react';
import { useState } from 'react';
import type { Category, SavedRoundState, StatBucket, StatsStore } from '../types';
import { MAX_ATTEMPTS, buildShareText } from '../utils/evaluateGuess';

interface StatsModalProps {
  open: boolean;
  category: Category;
  puzzleNumber: number;
  countdown: string;
  round: SavedRoundState;
  stats: StatsStore;
  colorblind: boolean;
  onClose: () => void;
  onStartDaily: () => void;
  onContinueEndless: () => void;
  onNextCategory: () => void;
  onPlayPractice: () => void;
  onToast: (msg: string) => void;
}

const EMPTY_BUCKET: StatBucket = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: [0, 0, 0, 0, 0, 0],
  bestScore: 0,
  lastCompletedDate: null
};

export function StatsModal({
  open,
  category,
  puzzleNumber,
  countdown,
  round,
  stats,
  colorblind,
  onClose,
  onStartDaily,
  onContinueEndless,
  onNextCategory,
  onPlayPractice,
  onToast
}: StatsModalProps) {
  const [scope, setScope] = useState<'overall' | 'category'>('overall');
  const [copied, setCopied] = useState(false);

  const bucket =
    scope === 'overall' ? stats.overall : stats.byCategory[category.id] ?? EMPTY_BUCKET;
  const winPct = bucket.played > 0 ? Math.round((bucket.won / bucket.played) * 100) : 0;
  const maxDist = Math.max(1, ...bucket.distribution);

  const handleShare = async () => {
    const text = buildShareText({
      puzzleNumber,
      category,
      mode: round.mode,
      hardMode: round.hardMode,
      rows: round.rows,
      won: round.status === 'won',
      score: round.score,
      colorblind
    });

    let ok = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
    }

    if (ok) {
      setCopied(true);
      onToast('Results copied to clipboard');
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      onToast('Could not copy automatically');
    }
  };

  const finished = round.status !== 'playing';
  const isTutorialComplete = round.mode === 'tutorial' && round.status === 'won';
  const isEndlessFinished = round.mode === 'endless' && finished;
  const nextCarryLetter = round.target[round.target.length - 1];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={e => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="stats-modal-title"
          className="fixed inset-0 z-40 grid place-items-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[88dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-studio-border bg-studio-surface p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <p
                  className="font-mono text-[10px] font-bold tracking-[0.18em]"
                  style={{ color: round.mode === 'endless' ? '#A78BFA' : category.accent }}
                >
                  {round.mode === 'daily'
                    ? `DAILY #${puzzleNumber}`
                    : round.mode === 'endless'
                      ? `ENDLESS CHAIN · BEST ${stats.bestEndlessChain ?? 0}`
                      : round.mode === 'tutorial'
                        ? 'GUIDED TUTORIAL'
                        : 'PRACTICE'}{' '}
                  · {category.shortName.toUpperCase()}
                </p>
                <h2 id="stats-modal-title" className="text-xl font-extrabold text-white">
                  {isTutorialComplete
                    ? 'Tutorial Complete!'
                    : isEndlessFinished
                      ? round.status === 'won'
                        ? `Chain #${round.endlessStreak ?? 1} Unbroken!`
                        : `Chain Ended (${round.endlessStreak ?? 0} solved)`
                      : finished
                        ? round.status === 'won'
                          ? 'Chain Complete!'
                          : 'Out of Attempts'
                        : 'Statistics'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close statistics"
                className="grid h-8 w-8 place-items-center rounded-full border border-studio-border bg-studio-surface-2 text-studio-muted hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Completed Round Summary */}
            {finished && (
              <div className="mt-4 rounded-xl border border-studio-border bg-studio-bg p-3.5 text-center">
                {isTutorialComplete && (
                  <p className="mb-3 text-xs leading-relaxed text-slate-300">
                    You just practiced every Relay Grid rule: <strong className="text-teal-300">Relay Lock</strong>,{' '}
                    <strong className="text-amber-300">Chain-Steering</strong>, duplicate letters, and{' '}
                    <strong className="text-rose-300">Chain Break</strong>!
                  </p>
                )}
                {isEndlessFinished && round.status === 'won' && (
                  <p className="mb-3 text-xs leading-relaxed text-violet-200">
                    Unbroken chain! Your next word starts with Row 1 locked on{' '}
                    <strong className="font-mono text-teal-300">🔒 {nextCarryLetter}</strong>.
                  </p>
                )}
                <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-studio-muted">
                  SECRET WORD
                </span>
                <div className="mt-2 flex justify-center gap-1.5">
                  {round.target.split('').map((ch, i) => (
                    <span
                      key={i}
                      className={`grid h-10 w-10 place-items-center rounded-lg font-mono text-lg font-extrabold text-slate-950 ${
                        colorblind ? 'bg-[#F97316]' : 'bg-[#14B8A6]'
                      }`}
                    >
                      {ch}
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-center gap-3 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1 font-mono font-bold">
                    <Trophy className="h-3.5 w-3.5 text-amber-400" />
                    {round.score} pts
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="font-mono">
                    {round.status === 'won' ? `${round.rows.length}/${MAX_ATTEMPTS}` : `X/${MAX_ATTEMPTS}`}
                  </span>
                  {round.hardMode && (
                    <>
                      <span className="text-slate-600">·</span>
                      <span className="inline-flex items-center gap-0.5 font-mono font-bold text-amber-300">
                        <Zap className="h-3 w-3" /> 1.5×
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Scope Toggle: Overall vs Current Category */}
            <div className="mt-4 grid grid-cols-2 rounded-xl border border-studio-border bg-studio-bg p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setScope('overall')}
                className={`rounded-lg py-1.5 transition ${
                  scope === 'overall' ? 'bg-studio-surface-2 text-white' : 'text-studio-muted hover:text-white'
                }`}
              >
                Overall
              </button>
              <button
                type="button"
                onClick={() => setScope('category')}
                className={`truncate rounded-lg px-2 py-1.5 transition ${
                  scope === 'category' ? 'bg-studio-surface-2 text-white' : 'text-studio-muted hover:text-white'
                }`}
              >
                {category.emoji} {category.shortName}
              </button>
            </div>

            {/* KPI Row */}
            <div className="mt-3 grid grid-cols-4 gap-2 text-center">
              <div className="rounded-xl border border-studio-border bg-studio-bg p-2.5">
                <strong className="block font-mono text-lg font-extrabold text-white">{bucket.played}</strong>
                <span className="font-mono text-[9px] tracking-wider text-studio-muted">PLAYED</span>
              </div>
              <div className="rounded-xl border border-studio-border bg-studio-bg p-2.5">
                <strong className="block font-mono text-lg font-extrabold text-white">{winPct}%</strong>
                <span className="font-mono text-[9px] tracking-wider text-studio-muted">WIN %</span>
              </div>
              <div className="rounded-xl border border-studio-border bg-studio-bg p-2.5">
                <strong className="inline-flex items-center justify-center gap-0.5 font-mono text-lg font-extrabold text-amber-300">
                  <Flame className="h-3.5 w-3.5" />
                  {bucket.currentStreak}
                </strong>
                <span className="block font-mono text-[9px] tracking-wider text-studio-muted">STREAK</span>
              </div>
              <div className="rounded-xl border border-studio-border bg-studio-bg p-2.5">
                <strong className="block font-mono text-lg font-extrabold text-teal-300">{bucket.maxStreak}</strong>
                <span className="font-mono text-[9px] tracking-wider text-studio-muted">MAX</span>
              </div>
            </div>

            {/* Guess Distribution Bar Chart */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-mono text-[10px] font-bold tracking-[0.16em] text-studio-muted">
                  GUESS DISTRIBUTION
                </h3>
                {bucket.bestScore > 0 && (
                  <span className="font-mono text-[10px] text-amber-300">
                    Best: {bucket.bestScore} pts
                  </span>
                )}
              </div>
              <div className="space-y-1.5">
                {bucket.distribution.map((count, i) => {
                  const pct = Math.max(8, Math.round((count / maxDist) * 100));
                  const highlight =
                    finished && round.status === 'won' && round.rows.length === i + 1;
                  return (
                    <div key={i} className="flex items-center gap-2 font-mono text-xs">
                      <span className="w-3 text-studio-muted">{i + 1}</span>
                      <div className="flex-1 rounded-md bg-studio-bg p-0.5">
                        <div
                          className={`flex h-5 items-center justify-end rounded px-2 text-[11px] font-bold transition-all duration-300 ${
                            highlight
                              ? colorblind
                                ? 'bg-[#F97316] text-slate-950'
                                : 'bg-[#14B8A6] text-slate-950'
                              : 'bg-slate-700/80 text-slate-200'
                          }`}
                          style={{ width: `${count > 0 ? pct : 8}%` }}
                        >
                          {count}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Midnight Countdown */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-studio-border bg-studio-bg px-3.5 py-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs text-studio-muted">
                <Clock className="h-3.5 w-3.5" />
                Next Daily Word
              </span>
              <strong className="font-mono text-sm font-bold tracking-wider text-white">
                {countdown}
              </strong>
            </div>

            {/* Actions */}
            <div className="mt-4 grid gap-2">
              {isTutorialComplete ? (
                <button
                  type="button"
                  onClick={() => {
                    onStartDaily();
                    onClose();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400 py-3 font-mono text-xs font-extrabold tracking-wider text-slate-950 transition hover:bg-teal-300 active:scale-[0.98]"
                >
                  <span>PLAY TODAY&apos;S DAILY PUZZLE</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : isEndlessFinished ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onContinueEndless();
                      onClose();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-400 py-3 font-mono text-xs font-extrabold tracking-wider text-slate-950 transition hover:bg-violet-300 active:scale-[0.98]"
                  >
                    <InfinityIcon className="h-4 w-4" />
                    <span>
                      {round.status === 'won'
                        ? `CONTINUE CHAIN (🔒 ${nextCarryLetter})`
                        : 'START NEW ENDLESS CHAIN'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-studio-border bg-studio-surface-2 py-2.5 font-mono text-xs font-bold tracking-wider text-white transition hover:border-slate-500 active:scale-[0.98]"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'COPIED TO CLIPBOARD' : 'SHARE RESULTS'}
                  </button>
                </>
              ) : (
                finished && (
                  <button
                    type="button"
                    onClick={handleShare}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 font-mono text-xs font-extrabold tracking-wider text-slate-950 transition active:scale-[0.98] ${
                      colorblind
                        ? 'bg-[#F97316] hover:bg-orange-400'
                        : 'bg-[#14B8A6] hover:bg-teal-400'
                    }`}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'COPIED TO CLIPBOARD' : 'SHARE RESULTS'}
                  </button>
                )
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onNextCategory();
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-studio-border bg-studio-surface-2 py-2.5 font-mono text-xs font-bold text-white transition hover:border-slate-500 active:scale-[0.98]"
                >
                  <span>Next Category</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPlayPractice();
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-studio-border bg-studio-surface-2 py-2.5 font-mono text-xs font-bold text-amber-300 transition hover:border-amber-400/50 active:scale-[0.98]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Play Practice</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
