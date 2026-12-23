import {
  BarChart3,
  ChevronDown,
  GraduationCap,
  HelpCircle,
  Infinity as InfinityIcon,
  Settings,
  Volume2,
  VolumeX,
  Zap
} from 'lucide-react';
import type { Category, GameMode } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface HeaderProps {
  category: Category;
  puzzleNumber: number;
  mode: GameMode;
  hardMode: boolean;
  canToggleHardMode: boolean;
  muted: boolean;
  onModeChange: (mode: GameMode) => void;
  onToggleHardMode: () => void;
  onToggleMute: () => void;
  onOpenCategories: () => void;
  onOpenHowToPlay: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
}

export function Header({
  category,
  puzzleNumber,
  mode,
  hardMode,
  canToggleHardMode,
  muted,
  onModeChange,
  onToggleHardMode,
  onToggleMute,
  onOpenCategories,
  onOpenHowToPlay,
  onOpenStats,
  onOpenSettings
}: HeaderProps) {
  return (
    <header className="w-full border-b border-studio-border/70 pb-2.5">
      {/* Top Row: Brand & Utility Icons */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenHowToPlay}
            aria-label="How to play"
            title="How to play"
            className="grid h-8 w-8 place-items-center rounded-lg border border-studio-border bg-studio-surface text-studio-muted transition hover:border-slate-500 hover:text-white active:scale-95"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleHardMode}
            aria-label="Toggle Hard Mode"
            aria-pressed={hardMode}
            title={
              canToggleHardMode
                ? hardMode
                  ? 'Hard Mode active (click to switch to Normal)'
                  : 'Switch to Hard Mode'
                : 'Can only be changed before your first guess'
            }
            className={`grid h-8 w-8 place-items-center rounded-lg border transition active:scale-95 ${
              hardMode
                ? 'border-amber-400/70 bg-amber-500/20 text-amber-300'
                : 'border-studio-border bg-studio-surface text-studio-muted hover:border-slate-500 hover:text-white'
            } ${!canToggleHardMode ? 'opacity-65' : ''}`}
          >
            <Zap className="h-4 w-4" />
          </button>
        </div>

        <div className="text-center leading-none">
          <h1 className="font-mono text-base font-extrabold tracking-[0.16em] text-white sm:text-lg">
            RELAY GRID
          </h1>
          <span
            className="mt-0.5 inline-block font-mono text-[10px] font-bold tracking-[0.15em]"
            style={{
              color:
                mode === 'daily'
                  ? category.accent
                  : mode === 'endless'
                    ? '#A78BFA'
                    : mode === 'tutorial'
                      ? '#38BDF8'
                      : '#F59E0B'
            }}
          >
            {mode === 'daily'
              ? `DAILY #${puzzleNumber}`
              : mode === 'endless'
                ? 'ENDLESS · UNBROKEN'
                : mode === 'tutorial'
                  ? 'GUIDED TUTORIAL'
                  : 'PRACTICE MODE'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenStats}
            aria-label="Statistics"
            title="Statistics"
            className="grid h-8 w-8 place-items-center rounded-lg border border-studio-border bg-studio-surface text-studio-muted transition hover:border-slate-500 hover:text-white active:scale-95"
          >
            <BarChart3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            aria-pressed={muted}
            title={muted ? 'Unmute sound' : 'Mute sound'}
            className={`grid h-8 w-8 place-items-center rounded-lg border border-studio-border bg-studio-surface transition hover:border-slate-500 active:scale-95 ${
              muted ? 'text-rose-400' : 'text-studio-muted hover:text-white'
            }`}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            title="Settings"
            className="grid h-8 w-8 place-items-center rounded-lg border border-studio-border bg-studio-surface text-studio-muted transition hover:border-slate-500 hover:text-white active:scale-95"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Second Row: Category Selector Pill + Mode Switcher */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={onOpenCategories}
          className="inline-flex min-w-0 items-center gap-1.5 rounded-full border bg-studio-surface px-2.5 py-1 text-xs font-semibold text-slate-100 transition hover:bg-studio-surface-2 active:scale-[0.98]"
          style={{ borderColor: `${category.accent}66` }}
        >
          <CategoryIcon name={category.icon} className="h-3.5 w-3.5 shrink-0" style={{ color: category.accent }} />
          <span className="truncate">{category.shortName}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-studio-muted" />
        </button>

        <div
          className="inline-flex items-center gap-0.5 rounded-full border border-studio-border bg-studio-surface p-0.5 text-[11px] font-bold"
          role="group"
          aria-label="Game mode"
        >
          <button
            type="button"
            onClick={() => onModeChange('daily')}
            aria-pressed={mode === 'daily'}
            className={`rounded-full px-2 py-0.5 transition ${
              mode === 'daily'
                ? 'bg-teal-500/20 text-teal-300'
                : 'text-studio-muted hover:text-white'
            }`}
          >
            Daily
          </button>
          <button
            type="button"
            onClick={() => onModeChange('endless')}
            aria-pressed={mode === 'endless'}
            title="Endless Mode — zero Chain Breaks, unbroken chain across words"
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition ${
              mode === 'endless'
                ? 'bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/50'
                : 'text-violet-300/90 hover:bg-violet-500/10 hover:text-violet-200'
            }`}
          >
            <InfinityIcon className="h-3.5 w-3.5" />
            <span>Endless</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('practice')}
            aria-pressed={mode === 'practice'}
            className={`rounded-full px-2 py-0.5 transition ${
              mode === 'practice'
                ? 'bg-amber-500/20 text-amber-300'
                : 'text-studio-muted hover:text-white'
            }`}
          >
            Practice
          </button>
          <button
            type="button"
            onClick={() => onModeChange('tutorial')}
            aria-pressed={mode === 'tutorial'}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition ${
              mode === 'tutorial'
                ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50'
                : 'text-sky-300/90 hover:bg-sky-500/10 hover:text-sky-200'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span className="hidden min-[380px]:inline">Tutorial</span>
          </button>
        </div>
      </div>
    </header>
  );
}
