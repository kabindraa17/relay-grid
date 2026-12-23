import { Delete } from 'lucide-react';
import type { LetterStatus } from '../types';

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK']
];

interface KeyboardProps {
  statusMap: Record<string, LetterStatus>;
  colorblind: boolean;
  onLetter: (letter: string) => void;
  onBackspace: () => void;
  onEnter: () => void;
}

export function Keyboard({
  statusMap,
  colorblind,
  onLetter,
  onBackspace,
  onEnter
}: KeyboardProps) {
  const keyColorClass = (key: string): string => {
    const status = statusMap[key];
    if (status === 'correct') {
      return colorblind
        ? 'border-[#F97316] bg-[#F97316] text-slate-950'
        : 'border-[#14B8A6] bg-[#14B8A6] text-slate-950';
    }
    if (status === 'present') {
      return colorblind
        ? 'border-[#38BDF8] bg-[#38BDF8] text-slate-950'
        : 'border-[#F59E0B] bg-[#F59E0B] text-slate-950';
    }
    if (status === 'absent') {
      return 'border-slate-800 bg-[#1B2230] text-slate-500';
    }
    return 'border-studio-border bg-studio-surface-2 text-slate-100 hover:bg-slate-700/80';
  };

  return (
    <section className="flex w-full flex-col gap-1.5 pt-1" aria-label="On-screen keyboard">
      {ROWS.map((row, rowIdx) => (
        <div key={rowIdx} className="flex justify-center gap-1">
          {row.map(code => {
            const isAction = code === 'ENTER' || code === 'BACK';
            return (
              <button
                key={code}
                type="button"
                onClick={() => {
                  if (code === 'ENTER') onEnter();
                  else if (code === 'BACK') onBackspace();
                  else onLetter(code);
                }}
                aria-label={code === 'BACK' ? 'Backspace' : code}
                className={`grid h-11 min-w-0 place-items-center rounded-lg border font-mono text-sm font-bold transition active:scale-95 sm:h-12 ${
                  isAction ? 'flex-[1.55] text-[11px] tracking-wider' : 'flex-1'
                } ${keyColorClass(code)}`}
              >
                {code === 'BACK' ? <Delete className="h-4 w-4" /> : code}
              </button>
            );
          })}
        </div>
      ))}
    </section>
  );
}
