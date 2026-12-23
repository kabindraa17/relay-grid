import { Lock, Unlink, Zap } from 'lucide-react';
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
  onActivateChainBreak
}: GameBoardProps) {
  const activeRowIndex = round.rows.length;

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

      {/* Compact status strip: Category theme badge + Chain Break / Hard Mode control */}
      <div className="mb-2 flex w-full max-w-[336px] items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-studio-surface/90 px-2.5 py-1 font-medium text-slate-200 ring-1 ring-studio-border">
          <span aria-hidden="true">{category.emoji}</span>
          <span>{category.shortName}</span>
        </span>

        {round.hardMode ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/35">
            <Zap className="h-3 w-3" />
            HARD MODE
          </span>
        ) : (
          <button
            type="button"
            onClick={onActivateChainBreak}
            disabled={!canUseChainBreak}
            title={
              canUseChainBreak
                ? 'Shatter the Relay Lock for this turn and start with any letter'
                : round.rows.length === 0
                  ? 'Available from Row 2 onward'
                  : round.chainBreakActive
                    ? 'Chain Break active for this row'
                    : 'Chain Break already used'
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold transition ${
              canUseChainBreak
                ? 'cursor-pointer border-rose-400/55 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 active:scale-95'
                : round.chainBreakActive
                  ? 'border-rose-400/60 bg-rose-500/25 text-rose-100'
                  : 'cursor-not-allowed border-studio-border bg-studio-surface/60 text-slate-500'
            }`}
          >
            {round.chainBreakActive ? (
              <>
                <Unlink className="h-3 w-3" />
                <span>CHAIN BROKEN</span>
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
        className="w-full max-w-[322px] sm:max-w-[336px]"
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
                    r > 0 &&
                    (submitted ? !submitted.usedChainBreak : isActive && isRowLocked);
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
