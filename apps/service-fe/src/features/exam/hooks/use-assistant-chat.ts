import { useState } from 'react';

import { chatWithAssistant, getAssistantHistory } from '@/features/exam/api/exam-api';
import type { AssistantHistoryEntry, ChatTurn, ExamSession, FileEdit } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';

export interface ChatEntry extends ChatTurn {
  edits: Array<{ path: string; summary: string }>;
}

function toEntries(entry: AssistantHistoryEntry): ChatEntry[] {
  return [
    { role: 'user', text: entry.message, edits: [] },
    { role: 'assistant', text: entry.reply, edits: entry.edits },
  ];
}

function useRestoredEntries(sessionId: string): ChatEntry[] {
  const history = useAsyncResource(sessionId, (signal) => getAssistantHistory(sessionId, signal)).data;
  return history === null ? [] : history.flatMap(toEntries);
}

export interface AssistantChatOptions {
  session: ExamSession;
  activeFile: string | null;
  beforeSend: () => Promise<void>;
  onEdits: (edits: FileEdit[]) => void;
}

export function useAssistantChat({ session, activeFile, beforeSend, onEdits }: AssistantChatOptions) {
  const restored = useRestoredEntries(session.id);
  const [added, setEntries] = useState<ChatEntry[]>([]);
  const entries = [...restored, ...added];
  const [pending, setPending] = useState(false);

  const addReply = (text: string, edits: ChatEntry['edits'] = []) => {
    setEntries((prev) => [...prev, { role: 'assistant', text, edits }]);
  };

  const send = async (message: string) => {
    const history = entries.map(({ role, text }) => ({ role, text }));
    setEntries((prev) => [...prev, { role: 'user', text: message, edits: [] }]);
    setPending(true);
    try {
      await beforeSend();
      const reply = await chatWithAssistant(session.id, { message, history, activeFile });
      addReply(reply.reply, reply.edits);
      if (reply.edits.length > 0) {
        onEdits(reply.edits);
      }
    } catch (error) {
      addReply(`오류: ${toErrorMessage(error)}`);
    } finally {
      setPending(false);
    }
  };

  return { entries, pending, send };
}
