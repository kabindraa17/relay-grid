import { AnimatePresence, motion } from 'framer-motion';
import { Check, Search, X } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES } from '../data/categories';
import type { CategoryId } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface CategoryModalProps {
  open: boolean;
  selectedId: CategoryId;
  dailyCompletionMap: Partial<Record<CategoryId, 'won' | 'lost'>>;
  onSelect: (id: CategoryId) => void;
  onClose: () => void;
}

export function CategoryModal({
  open,
  selectedId,
  dailyCompletionMap,
  onSelect,
  onClose
}: CategoryModalProps) {
  const [query, setQuery] = useState('');

  const filtered = CATEGORIES.filter(cat => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      cat.name.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q)
    );
  });

  const completedCount = Object.values(dailyCompletionMap).filter(Boolean).length;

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
          aria-labelledby="cat-modal-title"
          className="fixed inset-0 z-40 grid place-items-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-studio-border bg-studio-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-studio-border px-5 py-4">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-teal-400">
                  {completedCount}/{CATEGORIES.length} COMPLETED TODAY
                </p>
                <h2 id="cat-modal-title" className="text-lg font-bold text-white">
                  Select Category
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close categories"
                className="grid h-8 w-8 place-items-center rounded-full border border-studio-border bg-studio-surface-2 text-studio-muted hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-studio-border/60 px-4 py-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-studio-muted" />
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Filter 18 categories…"
                  className="w-full rounded-xl border border-studio-border bg-studio-bg py-2 pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                />
              </div>
              <p className="mt-2 text-[11px] text-studio-muted">
                The secret word comes from your chosen theme, while any valid 5-letter English word can be guessed to steer the chain.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 overflow-y-auto p-4 sm:grid-cols-2">
              {filtered.map(cat => {
                const isSelected = cat.id === selectedId;
                const dailyStatus = dailyCompletionMap[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelect(cat.id);
                      onClose();
                    }}
                    className={`group flex items-start gap-3 rounded-xl border p-3 text-left transition active:scale-[0.98] ${
                      isSelected
                        ? 'bg-studio-surface-2'
                        : 'border-studio-border bg-studio-bg/70 hover:border-slate-600 hover:bg-studio-surface-2/70'
                    }`}
                    style={{
                      borderColor: isSelected ? cat.accent : undefined,
                      boxShadow: isSelected ? `0 0 0 1px ${cat.accent}55` : undefined
                    }}
                  >
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                      style={{
                        backgroundColor: `${cat.accent}20`,
                        color: cat.accent
                      }}
                    >
                      <CategoryIcon name={cat.icon} className="h-4.5 w-4.5" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-sm font-bold text-white">
                          {cat.shortName}
                        </span>
                        {dailyStatus === 'won' && (
                          <span
                            className="grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full bg-teal-500/25 text-teal-300"
                            title="Solved today"
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                        )}
                        {dailyStatus === 'lost' && (
                          <span
                            className="grid h-4.5 w-4.5 shrink-0 place-items-center rounded-full bg-rose-500/20 text-rose-300"
                            title="Played today"
                          >
                            <X className="h-3 w-3 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-studio-muted">
                        {cat.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
