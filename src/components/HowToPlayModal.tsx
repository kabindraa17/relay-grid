import { AnimatePresence, motion } from 'framer-motion';
import { GraduationCap, Infinity as InfinityIcon, Lock, Unlink, X, Zap } from 'lucide-react';

interface HowToPlayModalProps {
  open: boolean;
  colorblind: boolean;
  onStartTutorial: () => void;
  onClose: () => void;
}

export function HowToPlayModal({ open, colorblind, onStartTutorial, onClose }: HowToPlayModalProps) {
  const correctBg = colorblind ? 'bg-[#F97316] text-slate-950' : 'bg-[#14B8A6] text-slate-950';
  const presentBg = colorblind ? 'bg-[#38BDF8] text-slate-950' : 'bg-[#F59E0B] text-slate-950';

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
          aria-labelledby="howto-title"
          className="fixed inset-0 z-40 grid place-items-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[86dvh] w-full max-w-sm overflow-y-auto rounded-2xl border border-studio-border bg-studio-surface p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-teal-400">
                  RULES OF THE RELAY
                </p>
                <h2 id="howto-title" className="text-xl font-extrabold text-white">
                  How to Play
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close rules"
                className="grid h-8 w-8 place-items-center rounded-full border border-studio-border bg-studio-surface-2 text-studio-muted hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Guess the hidden 5-letter word from your selected category in <strong>6 attempts</strong>.
            </p>

            {/* Relay Rule Visual */}
            <div className="mt-3 rounded-xl border border-studio-border bg-studio-bg p-3.5">
              <p className="mb-2.5 text-xs font-bold text-white">
                The Relay Lock (Rows 2–6)
              </p>
              <div className="flex items-center justify-center gap-1 font-mono text-sm font-extrabold">
                {['C', 'R', 'A', 'N'].map(ch => (
                  <span key={ch} className="grid h-9 w-9 place-items-center rounded-lg bg-[#334155] text-slate-200">
                    {ch}
                  </span>
                ))}
                <span className={`grid h-9 w-9 place-items-center rounded-lg ring-2 ring-teal-400 ${presentBg}`}>
                  E
                </span>
              </div>
              <div className="my-1 text-center font-mono text-xs text-teal-400">↳ locks into Column 1</div>
              <div className="flex items-center justify-center gap-1 font-mono text-sm font-extrabold">
                <span className="relative grid h-9 w-9 place-items-center rounded-lg border border-teal-400 bg-teal-950/60 text-teal-100">
                  E
                  <Lock className="absolute -top-1.5 -left-1.5 h-3.5 w-3.5 rounded-full bg-teal-400 p-0.5 text-slate-950" />
                </span>
                {['P', 'O', 'C', 'H'].map(ch => (
                  <span key={ch} className="grid h-9 w-9 place-items-center rounded-lg border border-studio-border bg-studio-surface text-slate-200">
                    {ch}
                  </span>
                ))}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-studio-muted">
                Every guess after Row 1 must start with the <strong>final letter</strong> of your previous guess.
                Steer your chain so the row before your answer ends with the secret word&apos;s first letter!
              </p>
            </div>

            {/* Color Key */}
            <div className="mt-3 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md font-mono font-extrabold ${correctBg}`}>
                  T
                </span>
                <span>Right letter in the right spot.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md font-mono font-extrabold ${presentBg}`}>
                  A
                </span>
                <span>In the word, but in a different spot.</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#334155] font-mono font-extrabold text-slate-200">
                  N
                </span>
                <span>Not in the target word.</span>
              </div>
            </div>

            {/* Chain Break & Hard Mode */}
            <div className="mt-3 space-y-2 rounded-xl border border-studio-border bg-studio-bg p-3 text-xs text-studio-muted">
              <p className="flex items-start gap-2">
                <Unlink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                <span>
                  <strong className="text-slate-200">1× Chain Break (Row 4+):</strong> Unlocks after your 3rd guess in Normal Mode—shatter the padlock once to start a row with any letter.
                </span>
              </p>
              <p className="flex items-start gap-2">
                <InfinityIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
                <span>
                  <strong className="text-slate-200">Endless Mode:</strong> Zero Chain Breaks! Every solved word locks its last letter into Row 1 of the next word—see how long you can keep the chain unbroken.
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>
                  <strong className="text-slate-200">Hard Mode (1.5× score):</strong> Zero Chain Breaks, and all revealed hints must be reused (Relay Lock still takes priority on Column 1).
                </span>
              </p>
            </div>

            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={() => {
                  onStartTutorial();
                  onClose();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-400 py-3 font-mono text-xs font-extrabold tracking-wider text-slate-950 transition hover:bg-sky-300 active:scale-[0.98]"
              >
                <GraduationCap className="h-4 w-4" />
                PLAY VISUAL TUTORIAL
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full rounded-xl border border-studio-border bg-studio-surface-2 py-2.5 font-mono text-xs font-bold tracking-wider text-slate-200 transition hover:border-slate-500 active:scale-[0.98]"
              >
                BACK TO GAME
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
