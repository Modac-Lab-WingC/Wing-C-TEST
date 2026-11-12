import { cn } from '@wing/ui/lib/utils';
import { Bot, FilePen } from 'lucide-react';

import { AssistantComposer } from '@/features/exam/components/assistant-composer';
import { FacilitatorThread } from '@/features/exam/components/facilitator-thread';
import { useAssistantChat, type AssistantChatOptions, type ChatEntry } from '@/features/exam/hooks/use-assistant-chat';
import { MarkdownView } from '@/shared/ui/markdown-view';

type AssistantPanelProps = AssistantChatOptions;

function EntryBubble({ entry }: { entry: ChatEntry }) {
  return (
    <li className={cn('flex flex-col gap-1', entry.role === 'user' ? 'items-end' : 'items-start')}>
      {entry.role === 'user' ? (
        <div className="max-w-[90%] rounded-lg bg-primary px-3 py-2 text-sm break-words whitespace-pre-wrap text-primary-foreground">
          {entry.text}
        </div>
      ) : (
        <div className="max-w-[90%] rounded-lg bg-muted px-3 py-2 break-words">
          <MarkdownView source={entry.text} size="chat" />
        </div>
      )}
      {entry.edits.map((edit) => (
        <div
          key={edit.path}
          title={`${edit.path}\n${edit.summary}`}
          className="grid h-12 w-full max-w-[90%] grid-cols-[auto_1fr] items-center gap-x-2 rounded-md border px-2.5 text-xs"
        >
          <FilePen className="row-span-2 size-4 shrink-0 text-muted-foreground" />
          <span className="truncate font-medium text-foreground">{edit.path}</span>
          <span className="truncate text-muted-foreground">{edit.summary}</span>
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
