import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { Code, FileQuestion } from 'lucide-react';

import { CodingAgentChat } from '@/features/exam/components/coding-agent-chat';
import { ProblemAgentChat } from '@/features/exam/components/problem-agent-chat';
import type { AssistantPanelState } from '@/features/exam/hooks/use-assistant-panel-state';
import type { ExamSession } from '@/features/exam/types/exam';

interface AssistantPanelProps {
  session: ExamSession;
  state: AssistantPanelState;
}

const TAB_TRIGGER_CLASS = 'h-auto min-w-0 flex-wrap px-2 py-1.5 text-xs leading-tight break-keep whitespace-normal';
const TAB_CONTENT_CLASS = 'min-h-0 flex-1 data-[state=inactive]:hidden';

export function AssistantPanel({ session, state }: AssistantPanelProps) {
  const { tab, setTab, drafts, setDraft, chat, problem } = state;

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
        </TabsTrigger>
      </TabsList>
      <TabsContent value="coding" forceMount className={TAB_CONTENT_CLASS}>
        <CodingAgentChat
          session={session}
          chat={chat}
          problem={problem}
          draft={drafts.coding}
          onDraftChange={(value) => {
            setDraft('coding', value);
          }}
        />
      </TabsContent>
      <TabsContent value="problem" forceMount className={TAB_CONTENT_CLASS}>
        <ProblemAgentChat
          session={session}
          problem={problem}
          draft={drafts.problem}
          onDraftChange={(value) => {
            setDraft('problem', value);
          }}
        />
      </TabsContent>
    </Tabs>
  );
}
