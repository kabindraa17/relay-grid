import { Lock, Unlink } from 'lucide-react';
import type { LetterStatus } from '../types';

interface TileProps {
  letter: string;
  status?: LetterStatus;
  colIndex: number;
  isFlipping: boolean;
  isWinningRow: boolean;
  isLocked: boolean;
  usedChainBreak: boolean;
  isActiveSlot: boolean;
  colorblind: boolean;
  accentColor: string;
}

export function Tile({
  letter,
  status,
  colIndex,
  isFlipping,
  isWinningRow,
  isLocked,
  usedChainBreak,
  isActiveSlot,
  colorblind,
  accentColor
}: TileProps) {
  let colorClasses = 'border-studio-border bg-studio-surface/90 text-slate-100';

  if (status === 'correct') {
    colorClasses = colorblind
      ? 'border-[#F97316] bg-[#F97316] text-slate-950 shadow-[0_0_16px_rgba(249,115,22,0.38)]'
      : 'border-[#14B8A6] bg-[#14B8A6] text-slate-950 shadow-[0_0_16px_rgba(20,184,166,0.38)]';
  } else if (status === 'present') {
    colorClasses = colorblind
      ? 'border-[#38BDF8] bg-[#38BDF8] text-slate-950'
      : 'border-[#F59E0B] bg-[#F59E0B] text-slate-950';
  } else if (status === 'absent') {
    colorClasses = 'border-[#334155] bg-[#334155] text-slate-200';
  } else if (isLocked) {
    colorClasses = 'border-teal-400/75 bg-teal-950/45 text-teal-100 shadow-[inset_0_0_12px_rgba(20,184,166,0.22)]';
  } else if (letter) {
    colorClasses = 'border-slate-500 bg-studio-surface-2 text-white';
  }

  const animClass = isWinningRow
    ? 'animate-win-bounce'
    : isFlipping
      ? 'animate-tile-flip'
      : letter && !status && !isLocked
        ? 'animate-tile-pop'
        : '';

  const delayMs = isFlipping ? colIndex * 110 : isWinningRow ? colIndex * 65 : 0;

  return (
    <div
      role="gridcell"
      aria-label={letter ? `${letter}${isLocked ? ', relay locked' : ''}` : 'empty'}
      className={`relative grid aspect-square select-none place-items-center rounded-xl border-2 font-mono text-2xl font-extrabold transition-colors duration-200 sm:text-[27px] ${colorClasses} ${animClass}`}
      style={{
        animationDelay: delayMs ? `${delayMs}ms` : undefined,
        boxShadow:
          isActiveSlot && !status
            ? `0 0 0 1px ${accentColor}88, inset 0 0 12px ${accentColor}22`
            : undefined,
        borderColor: isActiveSlot && !status && !isLocked ? accentColor : undefined
      }}
    >
      <span className="leading-none">{letter}</span>

      {/* Relay Lock padlock badge on Column 1 */}
      {isLocked && (
        <span
          className={`absolute -top-1.5 -left-1.5 grid h-4 w-4 place-items-center rounded-full shadow ${
            status
              ? 'bg-slate-950/80 text-white'
              : 'bg-teal-400 text-slate-950'
          }`}
          title="Locked from previous word's final letter"
        >
          <Lock className="h-2.5 w-2.5 stroke-[2.6]" />
        </span>
      )}

      {/* Broken-link badge when Chain Break was used on this row */}
      {usedChainBreak && colIndex === 0 && (
        <span
          className="absolute -top-1.5 -left-1.5 grid h-4 w-4 place-items-center rounded-full bg-rose-500 text-white shadow"
          title="Chain Break used on this row"
        >
          <Unlink className="h-2.5 w-2.5 stroke-[2.6]" />
        </span>
      )}
    </div>
  );
}
