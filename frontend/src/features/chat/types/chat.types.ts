export interface ChatHistoryTurn {
  user: string;
  assistant: string;
}

export interface ChatRequest {
  message: string;
  moves: string[];
  history?: ChatHistoryTurn[];
  temperature?: number;
}

export interface ChatResponse {
  reply: string;
  toolUsed: string | null;
  toolCall: string | null;
  toolResult: string | null;
  toolPayload: Record<string, unknown> | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  toolUsed?: string | null;
  isError?: boolean;
}