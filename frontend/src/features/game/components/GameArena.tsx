import { AlertTriangle } from 'lucide-react';
import { useTranslation, type TranslationKey } from '../../../shared/i18n';
import { resolveMovePose } from '../assets';
import { useGameDuel } from '../hooks/useGameDuel';
import type { PlayRoundResponse, StartRoundResponse } from '../types/game.types';
import { ArenaActionDock } from './ArenaActionDock';
import { ArenaScene } from './ArenaScene';
import { ArenaTopBar } from './ArenaTopBar';
import { NotepadMiniScreen } from './NotepadMiniScreen';

interface GameArenaProps {
  moves: string[];
  round: StartRoundResponse;
  isStartingNext: boolean;
  topLabel?: string;
  onRequestNextRound: () => void;
  onBackToMenu: () => void;
  onOpenSettings: () => void;
  onOpenFairPlay: (result: PlayRoundResponse) => void;
}

export function GameArena({
  moves,
  round,
  isStartingNext,
  topLabel = '',
  onRequestNextRound,
  onBackToMenu,
  onOpenSettings,
  onOpenFairPlay,
}: GameArenaProps) {
  const { t } = useTranslation();
  const duel = useGameDuel({
    round,
    isStartingNext,
    onRoundExpired: onRequestNextRound,
  });

  const errorMessage = duel.errorCode
    ? t(`errors.${duel.errorCode}` as TranslationKey)
    : null;

  const showNotepadMiniScreen =
    duel.phase === 'revealed' &&
    duel.result !== null &&
    resolveMovePose(duel.result.userMove) === 'custom';

  const pcCustomMoveLabel =
    duel.phase === 'revealed' &&
    duel.result !== null &&
    resolveMovePose(duel.result.computerMove) === 'custom'
      ? duel.result.computerMove
      : undefined;

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#09060d] select-none">
      <ArenaScene
        pcMood={duel.pcMood}
        pcPose={duel.pcPose}
        pcCustomMoveLabel={pcCustomMoveLabel}
        playerPose={duel.playerPose}
        playerMoveLabel={duel.activePlayerMoveLabel}
        isWritingCustom={duel.isWritingCustom}
        handVisibility={duel.handVisibility}
        isHandshake={duel.isHandshake}
        topLabel={topLabel}
      />

      <ArenaTopBar
        hmac={round.hmac}
        isBusy={duel.isBusy}
        onBackToMenu={onBackToMenu}
        onOpenSettings={onOpenSettings}
      />

      {errorMessage && (
        <div
          role="alert"
          className="absolute top-16 left-1/2 z-30 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-2.5 rounded-xl border border-rose-500/60 bg-rose-950/90 px-4 py-2.5 text-xs font-semibold text-rose-100 shadow-lg backdrop-blur-md sm:top-20"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {showNotepadMiniScreen && duel.result && (
        <NotepadMiniScreen moveText={duel.result.userMove} />
      )}

      <ArenaActionDock
        moves={moves}
        phase={duel.phase}
        isBusy={duel.isBusy}
        isStartingNext={isStartingNext}
        result={duel.result}
        onHoverMove={duel.setHoveringMove}
        onSelectMove={(move) => {
          void duel.selectMove(move);
        }}
        onRequestNextRound={onRequestNextRound}
        onOpenFairPlay={onOpenFairPlay}
      />
    </main>
  );
}