import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { CategoryModal } from './components/CategoryModal';
import { GameBoard } from './components/GameBoard';
import { Header } from './components/Header';
import { HowToPlayModal } from './components/HowToPlayModal';
import { Keyboard } from './components/Keyboard';
import { SettingsModal } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import { useRelayGame } from './hooks/useRelayGame';

type ModalId = 'categories' | 'stats' | 'howto' | 'settings' | null;

export default function App() {
  const game = useRelayGame();
  const [openModal, setOpenModal] = useState<ModalId>(null);

  // Auto-open Stats/Results modal after a finished round's celebration completes
  useEffect(() => {
    if (game.resultTrigger > 0) {
      setOpenModal('stats');
    }
  }, [game.resultTrigger]);

  // Physical keyboard input support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Escape' && openModal) {
        setOpenModal(null);
        return;
      }
      if (openModal) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        game.submitGuess();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        game.backspace();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        game.typeLetter(e.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openModal, game]);

  return (
    <div
      className="relative flex h-dvh w-full justify-center overflow-hidden bg-studio-bg text-studio-text"
      style={{
        backgroundImage: `radial-gradient(circle at 50% -10%, ${game.category.accent}20 0%, #0D1017 55%)`
      }}
    >
      <div className="relative flex h-dvh max-h-[860px] w-full max-w-[490px] flex-col justify-between px-3 pt-[max(10px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]">
        <Header
          category={game.category}
          puzzleNumber={game.schedule.puzzleNumber}
          mode={game.mode}
          hardMode={game.round.hardMode}
          canToggleHardMode={game.canToggleHardMode}
          muted={game.settings.muted}
          onModeChange={game.setMode}
          onToggleHardMode={game.toggleHardMode}
          onToggleMute={() => game.updateSettings({ muted: !game.settings.muted })}
          onOpenCategories={() => setOpenModal('categories')}
          onOpenHowToPlay={() => setOpenModal('howto')}
          onOpenStats={() => setOpenModal('stats')}
          onOpenSettings={() => setOpenModal('settings')}
        />

        {/* Floating Toast Banner */}
        <div
          className="pointer-events-none fixed top-24 left-1/2 z-50 -translate-x-1/2"
          aria-live="polite"
          aria-atomic="true"
        >
          <AnimatePresence>
            {game.toast && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                className="whitespace-nowrap rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-950 shadow-xl"
              >
                {game.toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <main className="flex min-h-0 flex-1 items-center justify-center py-1">
          <GameBoard
            category={game.category}
            round={game.round}
            currentInput={game.currentInput}
            isRowLocked={game.isRowLocked}
            canUseChainBreak={game.canUseChainBreak}
            revealingRow={game.revealingRow}
            shakingRow={game.shakingRow}
            colorblind={game.settings.colorblind}
            showConfetti={game.showConfetti}
            tutorialStep={game.tutorialStep}
            onFillTutorialStep={game.fillTutorialStep}
            onActivateChainBreak={game.activateChainBreak}
          />
        </main>

        <Keyboard
          statusMap={game.keyboardMap}
          colorblind={game.settings.colorblind}
          onLetter={game.typeLetter}
          onBackspace={game.backspace}
          onEnter={game.submitGuess}
        />
      </div>

      {/* Modals */}
      <CategoryModal
        open={openModal === 'categories'}
        selectedId={game.categoryId}
        dailyCompletionMap={game.dailyCompletionMap}
        onSelect={game.selectCategory}
        onClose={() => setOpenModal(null)}
      />

      <StatsModal
        open={openModal === 'stats'}
        category={game.category}
        puzzleNumber={game.schedule.puzzleNumber}
        countdown={game.schedule.countdown}
        round={game.round}
        stats={game.stats}
        colorblind={game.settings.colorblind}
        onClose={() => setOpenModal(null)}
        onStartDaily={() => game.setMode('daily')}
        onContinueEndless={game.continueEndlessChain}
        onNextCategory={game.selectNextUnfinishedCategory}
        onPlayPractice={game.startNewPracticeWord}
        onToast={game.showToast}
      />

      <HowToPlayModal
        open={openModal === 'howto'}
        colorblind={game.settings.colorblind}
        onStartTutorial={game.startTutorial}
        onClose={() => setOpenModal(null)}
      />

      <SettingsModal
        open={openModal === 'settings'}
        settings={game.settings}
        hardMode={game.round.hardMode}
        canToggleHardMode={game.canToggleHardMode}
        onToggleHardMode={game.toggleHardMode}
        onUpdateSettings={game.updateSettings}
        onClose={() => setOpenModal(null)}
      />
    </div>
  );
}
