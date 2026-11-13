import { Badge } from '@wing/ui/components/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { Code, FileQuestion } from 'lucide-react';
import { useState } from 'react';

import { CodingAgentChat } from '@/features/exam/components/coding-agent-chat';
import { ProblemAgentChat } from '@/features/exam/components/problem-agent-chat';
import type { AssistantChatOptions } from '@/features/exam/hooks/use-assistant-chat';
import type { AssistantTab, ProblemDraft } from '@/features/exam/types/exam';

interface AssistantPanelProps extends AssistantChatOptions {
  onSessionChanged: () => void;
  problemDraft: ProblemDraft | null;
}

const TAB_TRIGGER_CLASS = 'h-auto min-w-0 flex-wrap px-2 py-1.5 text-xs leading-tight break-keep whitespace-normal';
const TAB_CONTENT_CLASS = 'min-h-0 flex-1 data-[state=inactive]:hidden';

export function AssistantPanel({ onSessionChanged, problemDraft, ...chat }: AssistantPanelProps) {
  const { session } = chat;
  const [tab, setTab] = useState<AssistantTab>('coding');
  const [draftSeq, setDraftSeq] = useState(0);
  if (problemDraft !== null && problemDraft.seq !== draftSeq) {
    setDraftSeq(problemDraft.seq);
    setTab('problem');
  }
  const questionCount = session.questions.length;

  return (
    <Tabs
      value={tab}
      onValueChange={(next) => {
        setTab(next === 'problem' ? 'problem' : 'coding');
      }}
      className="flex h-full flex-col gap-0"
    >
      <TabsList
        variant="line"
        className="grid h-auto w-full shrink-0 grid-cols-2 border-b px-2 group-data-horizontal/tabs:h-auto"
      >
        <TabsTrigger value="coding" className={TAB_TRIGGER_CLASS}>
          <Code />
          <span>윙크 코딩 에이전트</span>
        </TabsTrigger>
        <TabsTrigger value="problem" className={TAB_TRIGGER_CLASS}>
          <FileQuestion />
          <span>윙크 문제정의 에이전트</span>
          {questionCount > 0 && (
            <Badge variant="secondary" title="지금까지 한 질문 수" className="shrink-0">
              질문 {questionCount}
            </Badge>
          )}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="coding" forceMount className={TAB_CONTENT_CLASS}>
        <CodingAgentChat {...chat} />
      </TabsContent>
      <TabsContent value="problem" forceMount className={TAB_CONTENT_CLASS}>
        <ProblemAgentChat session={session} onSessionChanged={onSessionChanged} draft={problemDraft} />
      </TabsContent>
    </Tabs>
  );
}
