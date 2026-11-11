import { cn } from '@wing/ui/lib/utils';
import { Bot, FilePen } from 'lucide-react';

import { AssistantComposer } from '@/features/exam/components/assistant-composer';
import { FacilitatorThread } from '@/features/exam/components/facilitator-thread';
import { useAssistantChat, type AssistantChatOptions, type ChatEntry } from '@/features/exam/hooks/use-assistant-chat';

type AssistantPanelProps = AssistantChatOptions;

function EntryBubble({ entry }: { entry: ChatEntry }) {
  return (
    <li className={cn('flex flex-col gap-1', entry.role === 'user' ? 'items-end' : 'items-start')}>
      <div
        className={cn(
          'max-w-[90%] rounded-lg px-3 py-2 text-sm break-words whitespace-pre-wrap',
          entry.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted',
        )}
      >
        {entry.text}
      </div>
      {entry.edits.map((edit) => (
        <div
          key={edit.path}
          className="flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs text-muted-foreground"
        >
          <FilePen className="size-3.5" />
          <span className="font-medium text-foreground">{edit.path}</span>
          {edit.summary}
        </div>
      ))}
    </li>
  );
}

function Intro({ questionLimit }: { questionLimit: number }) {
  return (
    <li className="space-y-1 text-xs leading-relaxed text-muted-foreground">
      <p>코드 설명·수정, 테스트 작성 등을 도와드려요. AI가 수정한 코드는 에디터에 바로 반영됩니다.</p>
      <p>
        요구사항이 궁금하면 아래에서 <span className="font-medium text-foreground">진행자에게</span>를 골라 질문하세요.
        진행자 질문은 <span className="font-medium text-foreground">최대 {questionLimit}번</span>만 할 수 있습니다.
      </p>
    </li>
  );
}

export function AssistantPanel(props: AssistantPanelProps) {
  const { entries, pending, send } = useAssistantChat(props);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b px-3 text-sm font-medium">
        <Bot className="size-4" />
        AI 도우미
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <ul className="space-y-3 p-3">
          <Intro questionLimit={props.session.questionLimit} />
          <FacilitatorThread session={props.session} />
          {entries.map((entry, index) => (
            <EntryBubble key={`${String(index)}-${entry.role}`} entry={entry} />
          ))}
          {pending && <li className="text-xs text-muted-foreground">답변 기다리는 중…</li>}
        </ul>
      </div>
      <AssistantComposer
        session={props.session}
        pending={pending}
        onSend={(target, message) => void send(target, message)}
      />
    </div>
  );
}
