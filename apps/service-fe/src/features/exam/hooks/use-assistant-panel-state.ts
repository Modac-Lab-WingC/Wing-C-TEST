import { useCallback, useState } from 'react';

import { useAssistantChat, type AssistantChatOptions } from '@/features/exam/hooks/use-assistant-chat';
import { useProblemQuestions } from '@/features/exam/hooks/use-problem-questions';
import type { AssistantTab } from '@/features/exam/types/exam';

export type AssistantDrafts = Record<AssistantTab, string>;

const EMPTY_DRAFTS: AssistantDrafts = { coding: '', problem: '' };

export interface AssistantPanelState {
  tab: AssistantTab;
  setTab: (tab: AssistantTab) => void;
  drafts: AssistantDrafts;
  setDraft: (tab: AssistantTab, value: string) => void;
  chat: ReturnType<typeof useAssistantChat>;
  problem: ReturnType<typeof useProblemQuestions>;
}

export function useAssistantPanelState(
  options: AssistantChatOptions,
  onSessionChanged: () => void,
): AssistantPanelState {
  const [tab, setTab] = useState<AssistantTab>('coding');
  const [drafts, setDrafts] = useState<AssistantDrafts>(EMPTY_DRAFTS);
  const chat = useAssistantChat(options);
  const questions = useProblemQuestions(options.session, onSessionChanged);
  const problem = {
    ...questions,
    takeHint: () => {
      setTab('problem');
      return questions.takeHint();
    },
  };

  const setDraft = useCallback((target: AssistantTab, value: string) => {
    setDrafts((prev) => (prev[target] === value ? prev : { ...prev, [target]: value }));
  }, []);

  return { tab, setTab, drafts, setDraft, chat, problem };
}
