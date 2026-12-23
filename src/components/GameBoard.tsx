import { Infinity as InfinityIcon, Lock, Sparkles, Unlink, Zap } from 'lucide-react';
import type { TutorialStep } from '../data/tutorial';
import { TUTORIAL_STEPS } from '../data/tutorial';
import type { Category, SavedRoundState } from '../types';
import { MAX_ATTEMPTS, WORD_LENGTH } from '../utils/evaluateGuess';
import { ChainConnector } from './ChainConnector';
import { Tile } from './Tile';

interface GameBoardProps {
  category: Category;
  round: SavedRoundState;
  currentInput: string;
  isRowLocked: boolean;
  canUseChainBreak: boolean;
  revealingRow: number | null;
  shakingRow: number | null;
  colorblind: boolean;
  showConfetti: boolean;
  tutorialStep: TutorialStep | null;
  onFillTutorialStep: () => void;
  onActivateChainBreak: () => void;
}

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 37) % 84)}%`,
  tx: `${((i % 7) - 3) * 28}px`,
  delay: `${(i % 6) * 55}ms`,
  color: ['#14B8A6', '#F59E0B', '#38BDF8', '#FB7185', '#A78BFA', '#4ADE80'][i % 6]
}));

export function GameBoard({
  category,
  round,
  currentInput,
  isRowLocked,
  canUseChainBreak,
  revealingRow,
  shakingRow,
  colorblind,
  showConfetti,
  tutorialStep,
  onFillTutorialStep,
  onActivateChainBreak
}: GameBoardProps) {
  const activeRowIndex = round.rows.length;
  const highlightChainBreak = Boolean(tutorialStep?.requiresChainBreak && !round.chainBreakActive);

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* Lightweight celebratory confetti burst on win */}
      {showConfetti && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
          {CONFETTI_PIECES.map(p => (
            <span
              key={p.id}
              className="animate-confetti absolute top-2 h-2.5 w-1.5 rounded-xs"
              style={
                {
                  left: p.left,
                  backgroundColor: p.color,
                  animationDelay: p.delay,
                  '--tx': p.tx
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Visual Guided Tutorial Coach Banner */}
      {tutorialStep && (
        <div className="mb-2 w-full max-w-[348px] rounded-xl border border-sky-400/45 bg-gradient-to-br from-sky-500/15 via-studio-surface to-teal-500/10 px-3 py-2 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold tracking-wider text-sky-300">
              <Sparkles className="h-3 w-3 shrink-0" />
              {tutorialStep.badge}
            </span>
            <button
              type="button"
              onClick={onFillTutorialStep}
              className="shrink-0 rounded-md border border-teal-400/50 bg-teal-500/20 px-2 py-0.5 font-mono text-[10.5px] font-extrabold text-teal-200 transition hover:bg-teal-500/30 active:scale-95"
            >
              {highlightChainBreak ? `Break & Fill ${tutorialStep.word}` : `Fill ${tutorialStep.word}`}
            </button>
          </div>
          <p className="mt-1 text-[11.5px] leading-snug text-slate-100">
            {tutorialStep.instruction}
          </p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-slate-400">{tutorialStep.visualTip}</span>
            <div className="flex shrink-0 gap-1" aria-hidden="true">
              {TUTORIAL_STEPS.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 w-3 rounded-full transition-colors ${
                    idx < round.rows.length
                      ? 'bg-teal-400'
                      : idx === round.rows.length
                        ? 'bg-sky-300'
                        : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compact status strip: Category theme badge + Chain Break / Hard Mode control */}
      <div className="mb-2 flex w-full max-w-[336px] items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-studio-surface/90 px-2.5 py-1 font-medium text-slate-200 ring-1 ring-studio-border">
          <span aria-hidden="true">{category.emoji}</span>
          <span>{category.shortName}</span>
        </span>

        {round.mode === 'endless' ? (
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-violet-200 ring-1 ring-violet-400/40"
            title="Endless Mode: zero Chain Breaks—chain carries into every new word"
          >
            <InfinityIcon className="h-3.5 w-3.5 text-violet-300" />
            <span>CHAIN #{(round.endlessStreak ?? 0) + (round.status === 'won' ? 0 : 1)}</span>
            {round.carryLetter && <span className="text-teal-300">· 🔒{round.carryLetter}</span>}
          </span>
        ) : round.hardMode ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/35">
            <Zap className="h-3 w-3" />
            HARD MODE
          </span>
        ) : (
          <button
            type="button"
            onClick={onActivateChainBreak}
            aria-disabled={!canUseChainBreak}
            title={
              canUseChainBreak
                ? 'Shatter the Relay Lock for this turn and start with any letter'
                : round.rows.length < 3
                  ? 'Chain Break unlocks after your 3rd guess (Row 4+)'
                  : round.chainBreakActive
                    ? 'Chain Break active for this row'
                    : 'Chain Break already used'
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold transition ${
              highlightChainBreak
                ? 'animate-pulse cursor-pointer border-rose-400 bg-rose-500/30 text-white ring-2 ring-rose-400/60'
                : canUseChainBreak
                  ? 'cursor-pointer border-rose-400/55 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 active:scale-95'
                  : round.chainBreakActive
                    ? 'border-rose-400/60 bg-rose-500/25 text-rose-100'
                    : 'cursor-not-allowed border-studio-border bg-studio-surface/60 text-slate-400'
            }`}
          >
            {round.chainBreakActive ? (
              <>
                <Unlink className="h-3 w-3" />
                <span>CHAIN BROKEN</span>
              </>
            ) : round.chainBreaksLeft > 0 && round.rows.length < 3 ? (
              <>
                <Lock className="h-3 w-3" />
                <span>Break · Row 4+</span>
              </>
            ) : (
              <>
                <Lock className="h-3 w-3" />
                <span>Chain Break ({round.chainBreaksLeft})</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* 6x5 Puzzle Grid with SVG Relay Chain Connectors */}
      <div
        role="grid"
        aria-label="Relay Grid 6 by 5 letter grid"
        className={`w-full ${tutorialStep ? 'max-w-[280px] sm:max-w-[296px]' : 'max-w-[322px] sm:max-w-[336px]'}`}
      >
        {Array.from({ length: MAX_ATTEMPTS }, (_, r) => {
          const submitted = round.rows[r];
          const isActive = r === activeRowIndex && round.status === 'playing' && revealingRow === null;
          const isShaking = shakingRow === r;
          const isFlipping = revealingRow === r;
          const isWinningRow =
            round.status === 'won' && r === round.rows.length - 1 && revealingRow === null;

          // Determine if an SVG connector sits above this row (linking Row r-1 Col 5 -> Row r Col 1)
          const showConnectorAbove =
            r > 0 &&
            (r < round.rows.length || (r === round.rows.length && round.status === 'playing' && revealingRow === null));
          const connectorBroken = submitted ? submitted.usedChainBreak : isActive && round.chainBreakActive;

          return (
            <div key={r}>
              {showConnectorAbove ? (
                <ChainConnector broken={connectorBroken} accentColor={category.accent} />
              ) : r > 0 ? (
                <div className="h-1.5" />
              ) : null}

              <div
                role="row"
                className={`grid grid-cols-5 gap-1.5 ${isShaking ? 'animate-row-shake' : ''}`}
              >
                {Array.from({ length: WORD_LENGTH }, (_, c) => {
                  const letter = submitted
                    ? submitted.word[c]
                    : isActive
                      ? currentInput[c] ?? ''
                      : '';
                  const status = submitted ? submitted.statuses[c] : undefined;
                  const tileLocked =
                    c === 0 &&
                    ((r === 0 && round.mode === 'endless' && Boolean(round.carryLetter)) ||
                      (r > 0 && (submitted ? !submitted.usedChainBreak : isActive && isRowLocked)));
                  const tileBroken =
                    c === 0 &&
                    r > 0 &&
                    (submitted ? submitted.usedChainBreak : isActive && round.chainBreakActive);
                  const isActiveSlot = isActive && c === currentInput.length;

                  return (
                    <Tile
                      key={c}
                      letter={letter}
                      status={status}
                      colIndex={c}
                      isFlipping={isFlipping}
                      isWinningRow={isWinningRow}
                      isLocked={tileLocked}
                      usedChainBreak={tileBroken}
                      isActiveSlot={isActiveSlot}
                      colorblind={colorblind}
                      accentColor={category.accent}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
