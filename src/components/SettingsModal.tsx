import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, X, Zap } from 'lucide-react';
import type { AppSettings } from '../types';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  hardMode: boolean;
  canToggleHardMode: boolean;
  onToggleHardMode: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClose: () => void;
}

export function SettingsModal({
  open,
  settings,
  hardMode,
  canToggleHardMode,
  onToggleHardMode,
  onUpdateSettings,
  onClose
}: SettingsModalProps) {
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
          aria-labelledby="settings-title"
          className="fixed inset-0 z-40 grid place-items-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-sm rounded-2xl border border-studio-border bg-studio-surface p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-studio-border pb-3">
              <h2 id="settings-title" className="text-lg font-extrabold text-white">
                Settings
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="grid h-8 w-8 place-items-center rounded-full border border-studio-border bg-studio-surface-2 text-studio-muted hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <div>
                  <span className="flex items-center gap-1.5 text-sm font-bold text-white">
                    <Zap className="h-3.5 w-3.5 text-amber-400" />
                    Hard Mode
                  </span>
                  <p className="text-xs text-studio-muted">
                    {canToggleHardMode
                      ? 'No Chain Breaks · revealed hints must be reused (1.5× score)'
                      : 'Can only be changed before your first guess'}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={hardMode}
                  onChange={onToggleHardMode}
                  className="h-5 w-5 accent-amber-400"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-studio-border/60 pt-4">
                <div>
                  <span className="text-sm font-bold text-white">High-Contrast / Colorblind</span>
                  <p className="text-xs text-studio-muted">
                    Orange (#F97316) &amp; Sky Blue (#38BDF8) tile palette
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.colorblind}
                  onChange={e => onUpdateSettings({ colorblind: e.target.checked })}
                  className="h-5 w-5 accent-orange-500"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-studio-border/60 pt-4">
                <div>
                  <span className="text-sm font-bold text-white">Sound Effects</span>
                  <p className="text-xs text-studio-muted">
                    Procedural Web Audio clicks, marimba flips, and lock snaps
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={!settings.muted}
                  onChange={e => onUpdateSettings({ muted: !e.target.checked })}
                  className="h-5 w-5 accent-teal-400"
                />
              </label>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-studio-border pt-4 text-xs text-studio-muted">
              <a
                href="https://kabindraa17.github.io/"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                Portfolio <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://kabindraa17.github.io/games/"
                className="inline-flex items-center gap-1 hover:text-white"
              >
                Mini Arcade <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
