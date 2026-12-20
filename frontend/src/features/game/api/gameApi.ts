import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import type {
  PlayRoundRequest,
  PlayRoundResponse,
  StartRoundRequest,
  StartRoundResponse,
} from '../types/game.types';

export async function startRound(
  payload: StartRoundRequest,
): Promise<StartRoundResponse> {
  const { data } = await apiClient.post<StartRoundResponse>(
    '/api/game/start',
    payload,
  );
  return data;
}

export async function playRound(
  payload: PlayRoundRequest,
): Promise<PlayRoundResponse> {
  const { data } = await apiClient.post<PlayRoundResponse>(
    '/api/game/play',
    payload,
  );
  return data;
}

export function useStartRoundMutation() {
  return useMutation({
    mutationFn: (moves: string[]) => startRound({ moves }),
  });
}

export function usePlayRoundMutation() {
  return useMutation({
    mutationFn: (payload: PlayRoundRequest) => playRound(payload),
  });
}