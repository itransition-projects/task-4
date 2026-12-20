import { useState } from 'react';
import { ApiError } from './api/client';
import { HexChatWidget } from './features/chat/components/HexChatWidget';
import { FairPlayModal } from './features/fair-play/components/FairPlayModal';
import { useStartRoundMutation } from './features/game/api/gameApi';
import { GameArena } from './features/game/components/GameArena';
import {
  DEFAULT_MOVES,
  type PlayRoundResponse,
  type StartRoundResponse,
} from './features/game/types/game.types';
import { GameMenu } from './features/menu/components/GameMenu';
import { SettingsModal } from './features/settings/components/SettingsModal';

type Screen = 'menu' | 'playing';

function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [moves, setMoves] = useState<string[]>([...DEFAULT_MOVES]);
  const [round, setRound] = useState<StartRoundResponse | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [fairPlayResult, setFairPlayResult] =
    useState<PlayRoundResponse | null>(null);

  const startRoundMutation = useStartRoundMutation();

  const handleStartRound = (movesToUse: string[] = moves) => {
    setErrorCode(null);
    setFairPlayResult(null);
    startRoundMutation.mutate(movesToUse, {
      onSuccess: (data) => {
        setRound(data);
        setScreen('playing');
      },
      onError: (err) => {
        if (err instanceof ApiError) {
          setErrorCode(err.code);
        } else {
          setErrorCode('UNKNOWN_ERROR');
        }
      },
    });
  };

  const handleSaveSettings = (nextMoves: string[]) => {
    setMoves(nextMoves);
    setIsSettingsOpen(false);

    if (screen === 'playing') {
      handleStartRound(nextMoves);
    }
  };

  return (
    <>
      {screen === 'playing' && round ? (
        <GameArena
          key={round.roundId}
          moves={moves}
          round={round}
          isStartingNext={startRoundMutation.isPending}
          topLabel={'Task4\njanserik405@outlook.com'}
          onRequestNextRound={() => handleStartRound(moves)}
          onBackToMenu={() => setScreen('menu')}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenFairPlay={(result) => setFairPlayResult(result)}
        />
      ) : (
        <GameMenu
          isStarting={startRoundMutation.isPending}
          errorCode={errorCode}
          onStartGame={() => handleStartRound(moves)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          initialMoves={moves}
          onSave={handleSaveSettings}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {fairPlayResult && (
        <FairPlayModal
          result={fairPlayResult}
          onClose={() => setFairPlayResult(null)}
        />
      )}

      <HexChatWidget moves={moves} />
    </>
  );
}

export default App;
