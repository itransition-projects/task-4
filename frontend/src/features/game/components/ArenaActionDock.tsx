import { motion } from 'motion/react';
import { Loader2, RotateCcw, ShieldCheck } from 'lucide-react';
import { useTranslation } from '../../../shared/i18n';
import type { ArenaPhase } from '../hooks/useGameDuel';
import type { PlayRoundResponse, RoundOutcome } from '../types/game.types';

interface ArenaActionDockProps {
  moves: string[];
  phase: ArenaPhase;
  isBusy: boolean;
  isStartingNext: boolean;
  result: PlayRoundResponse | null;
  onHoverMove: (hovering: boolean) => void;
  onSelectMove: (move: string) => void;
  onRequestNextRound: () => void;
  onOpenFairPlay: (result: PlayRoundResponse) => void;
}

function outcomeBadgeStyle(outcome: RoundOutcome): string {
  if (outcome === 'Win') {
    return 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.35)]';
  }
  if (outcome === 'Lose') {
    return 'border-rose-500/60 bg-rose-500/20 text-rose-300 shadow-[0_0_24px_rgba(244,63,94,0.35)]';
  }
  return 'border-amber-400/60 bg-amber-500/20 text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.3)]';
}

export function ArenaActionDock({
  moves,
  phase,
  isBusy,
  isStartingNext,
  result,
  onHoverMove,
  onSelectMove,
  onRequestNextRound,
  onOpenFairPlay,
}: ArenaActionDockProps) {
  const { t } = useTranslation();

  if (phase === 'revealed' && result) {
    const outcomeLabel =
      result.outcome === 'Win'
        ? t('game.win')
        : result.outcome === 'Lose'
          ? t('game.lose')
          : t('game.draw');

    return (
      <footer className="absolute inset-x-0 bottom-3 z-20 flex justify-center px-2.5 pb-[env(safe-area-inset-bottom)] sm:bottom-5 sm:px-4">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex w-full max-w-xl flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#0b0812]/88 px-3 py-2.5 shadow-[0_16px_48px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:w-auto sm:max-w-none sm:gap-3 sm:px-5 sm:py-3.5"
        >
          <div
            className={`rounded-xl border px-3 py-1 font-display text-sm uppercase tracking-wider sm:px-4 sm:py-1.5 sm:text-lg ${outcomeBadgeStyle(result.outcome)}`}
          >
            {outcomeLabel}
          </div>

          <div className="flex items-center gap-2 px-1 font-mono text-xs font-bold text-white sm:px-2 sm:text-sm">
            <span className="text-rose-300">{result.userMove}</span>
            <span className="text-xs text-zinc-500">VS</span>
            <span className="text-emerald-300">{result.computerMove}</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenFairPlay(result)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/12 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-400/20 sm:px-4 sm:py-2 sm:text-xs"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>{t('game.verifyFairPlay')}</span>
          </button>

          <button
            type="button"
            disabled={isStartingNext}
            onClick={onRequestNextRound}
            className="clip-cyber inline-flex cursor-pointer items-center gap-2 bg-gradient-to-r from-rose-600 to-rose-500 px-4 py-2 font-display text-xs uppercase tracking-wider text-white shadow-[0_0_20px_rgba(255,42,85,0.45)] transition hover:from-rose-500 hover:to-pink-500 disabled:opacity-60 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            {isStartingNext ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RotateCcw className="h-4 w-4" />
            )}
            <span>{t('game.playAgain')}</span>
          </button>
        </motion.div>
      </footer>
    );
  }

  return (
    <footer className="absolute inset-x-0 bottom-3 z-20 flex justify-center px-2.5 pb-[env(safe-area-inset-bottom)] sm:bottom-5 sm:px-4">
      <div className="flex w-full max-w-4xl flex-col items-center gap-2 rounded-2xl border border-emerald-400/30 bg-[#0b0812]/84 px-3 py-2.5 shadow-[0_16px_48px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:w-auto sm:px-5 sm:py-3.5">
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-zinc-400">
          {isBusy ? t('common.loading') : t('game.chooseMove')}
        </span>

        <div className="cyber-scroll flex max-h-32 flex-wrap items-center justify-center gap-2 overflow-y-auto px-1 sm:max-h-28 sm:gap-2.5">
          {moves.map((move, index) => (
            <motion.button
              key={`${move}-${index}`}
              type="button"
              disabled={isBusy}
              whileHover={isBusy ? undefined : { y: -3, scale: 1.04 }}
              whileTap={isBusy ? undefined : { scale: 0.96 }}
              onMouseEnter={() => {
                if (phase === 'waiting') onHoverMove(true);
              }}
              onMouseLeave={() => onHoverMove(false)}
              onClick={() => onSelectMove(move)}
              className="clip-cyber cursor-pointer border border-white/15 bg-gradient-to-b from-white/12 to-white/5 px-3.5 py-2 font-display text-xs uppercase tracking-wider text-white transition hover:border-emerald-400/70 hover:from-rose-500/80 hover:to-rose-600/80 hover:shadow-[0_0_18px_rgba(255,42,85,0.45)] disabled:cursor-not-allowed disabled:opacity-45 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              {move}
            </motion.button>
          ))}
        </div>
      </div>
    </footer>
  );
}