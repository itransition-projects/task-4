import { useState } from 'react';
import { sendChatMessage } from '../api/chatApi';
import type { ChatHistoryTurn, ChatMessage } from '../types/chat.types';

const MAX_HISTORY_TURNS = 4;

interface UseHexChatOptions {
  moves: string[];
  networkErrorText: string;
}

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildHistory(messages: ChatMessage[]): ChatHistoryTurn[] {
  const clean = messages.filter((m) => !m.isError);
  const turns: ChatHistoryTurn[] = [];
  for (let i = 0; i < clean.length - 1; i++) {
    if (clean[i].role === 'user' && clean[i + 1].role === 'assistant') {
      turns.push({ user: clean[i].text, assistant: clean[i + 1].text });
      i++;
    }
  }
  return turns.slice(-MAX_HISTORY_TURNS);
}

export function useHexChat({ moves, networkErrorText }: UseHexChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isSending) return;

    const history = buildHistory(messages);
    const userMsg: ChatMessage = { id: makeId(), role: 'user', text };

    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    try {
      const response = await sendChatMessage({ message: text, moves, history });
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: 'assistant',
          text: response.reply,
          toolUsed: response.toolUsed,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: 'assistant',
          text: networkErrorText,
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const clearMessages = () => {
    if (isSending) return;
    setMessages([]);
  };

  return { messages, isSending, sendMessage, clearMessages };
}
