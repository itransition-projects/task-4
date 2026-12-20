export const DEFAULT_MOVES = ['Rock', 'Paper', 'Scissors'] as const;

export type RoundOutcome = 'Draw' | 'Win' | 'Lose';

export interface StartRoundRequest {
  moves: string[];
}

export interface StartRoundResponse {
  roundId: string;
  hmac: string;
}

export interface PlayRoundRequest {
  roundId: string;
  userMove: string;
}

export interface PlayRoundResponse {
  userMove: string;
  computerMove: string;
  secretKey: string;
  hmac: string;
  outcome: RoundOutcome;
}