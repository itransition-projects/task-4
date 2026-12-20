import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../api/client';
import { usePlayRoundMutation } from '../api/gameApi';
import {
  resolveMovePose,
  type HandPose,
  type HandVisibility,
  type PcMood,
} from '../assets';
import type {
  PlayRoundResponse,
  RoundOutcome,
  StartRoundResponse,
} from '../types/game.types';

export type ArenaPhase = 'waiting' | 'entering' | 'shaking' | 'revealed';

interface UseGameDuelOptions {
  round: StartRoundResponse;
  isStartingNext: boolean;
  onRoundExpired: () => void;
}

function outcomeToPcMood(outcome: RoundOutcome): PcMood {
  if (outcome === 'Win') return 'lose';
  if (outcome === 'Lose') return 'win';
  return 'draw';
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function useGameDuel({
  round,
  isStartingNext,
  onRoundExpired,
}: UseGameDuelOptions) {
  const playRoundMutation = usePlayRoundMutation();

  const [phase, setPhase] = useState<ArenaPhase>('waiting');
  const [isHoveringMove, setIsHoveringMove] = useState(false);
  const [selectedMove, setSelectedMove] = useState<string | null>(null);
  const [playerPose, setPlayerPose] = useState<HandPose>('idle');
  const [pcPose, setPcPose] = useState<HandPose>('idle');
  const [pcMood, setPcMood] = useState<PcMood>('idle');
  const [result, setResult] = useState<PlayRoundResponse | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const isBusy = phase === 'entering' || phase === 'shaking' || isStartingNext;

  const selectMove = async (chosenMove: string) => {
    if (isBusy || phase === 'revealed') return;

    const isCustomSelected = resolveMovePose(chosenMove) === 'custom';

    setErrorCode(null);
    setIsHoveringMove(false);
    setSelectedMove(chosenMove);

    setPhase('entering');
    setPlayerPose(isCustomSelected ? 'custom' : 'idle');
    setPcPose('idle');
    setPcMood('idle');

    const playPromise = playRoundMutation.mutateAsync({
      roundId: round.roundId,
      userMove: chosenMove,
    });

    await wait(240);
    if (!isMountedRef.current) return;

    setPhase('shaking');
    setPlayerPose(isCustomSelected ? 'custom' : 'shake');
    setPcPose('shake');
    setPcMood('shaking');

    try {
      const [data] = await Promise.all([playPromise, wait(1050)]);
      if (!isMountedRef.current) return;

      setResult(data);
      setPhase('revealed');
      setPcMood(outcomeToPcMood(data.outcome));

      if (data.outcome === 'Draw') {
        setPlayerPose('handshake');
        setPcPose('handshake');
      } else {
        setPlayerPose(resolveMovePose(data.userMove));
        setPcPose(resolveMovePose(data.computerMove));
      }
    } catch (err) {
      if (!isMountedRef.current) return;

      const code = err instanceof ApiError ? err.code : 'UNKNOWN_ERROR';
      setErrorCode(code);
      setSelectedMove(null);
      setPhase('waiting');
      setPlayerPose('idle');
      setPcPose('idle');
      setPcMood('idle');

      if (code === 'ROUND_NOT_FOUND') {
        onRoundExpired();
      }
    }
  };

  const handVisibility: HandVisibility =
    phase === 'waiting' ? (isHoveringMove ? 'peek' : 'hidden') : 'visible';

  const isHandshake =
    phase === 'revealed' &&
    playerPose === 'handshake' &&
    pcPose === 'handshake';

  const isWritingCustom =
    (phase === 'entering' || phase === 'shaking') &&
    selectedMove !== null &&
    resolveMovePose(selectedMove) === 'custom';

  const activePlayerMoveLabel = result?.userMove ?? selectedMove ?? undefined;

  return {
    phase,
    isBusy,
    playerPose,
    pcPose,
    pcMood,
    handVisibility,
    isHandshake,
    isWritingCustom,
    activePlayerMoveLabel,
    result,
    errorCode,
    setHoveringMove: setIsHoveringMove,
    selectMove,
  };
}
