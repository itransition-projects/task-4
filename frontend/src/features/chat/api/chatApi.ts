import axios from 'axios';
import type { ChatRequest, ChatResponse } from '../types/chat.types';

const BOT_API_URL = import.meta.env.VITE_BOT_API_URL ?? 'http://localhost:7860';

export const botApiClient = axios.create({
  baseURL: BOT_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120_000,
});

export async function sendChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  const { data } = await botApiClient.post<ChatResponse>('/api/chat', payload);
  return data;
}