import { cn } from '@wing/ui/lib/utils';
import { FilePen } from 'lucide-react';

import { ChatComposer } from '@/features/exam/components/chat-composer';
import { ProblemHintPicker } from '@/features/exam/components/problem-hint-picker';
import type { ChatEntry } from '@/features/exam/hooks/use-assistant-chat';
import type { AssistantPanelState } from '@/features/exam/hooks/use-assistant-panel-state';
import { useScrollToBottom } from '@/features/exam/hooks/use-scroll-to-bottom';
import type { ExamSession } from '@/features/exam/types/exam';
import { isFinished } from '@/features/exam/utils/stage-labels';
import { MarkdownView } from '@/shared/ui/markdown-view';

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

function Intro() {
  return (
    <li className="space-y-1 text-xs leading-relaxed text-muted-foreground">
      <p>코드 작성·수정, 테스트 작성, 코드 설명을 도와드려요. 에이전트가 수정한 코드는 에디터에 바로 반영됩니다.</p>
      <p>
        문제·요구사항이 궁금하면 <span className="font-medium text-foreground">윙크 문제정의 에이전트</span> 탭에서
        질문하세요.
      </p>
    </li>
  );
}

interface CodingAgentChatProps {
  session: ExamSession;
  chat: AssistantPanelState['chat'];
  problem: AssistantPanelState['problem'];
  draft: string;
  onDraftChange: (value: string) => void;
}

export function CodingAgentChat({ session, chat, problem: hint, draft, onDraftChange }: CodingAgentChatProps) {
  const { entries, pending, send } = chat;
  const finished = isFinished(session);
  const threadRef = useScrollToBottom<HTMLDivElement>(`${String(entries.length)}:${String(pending)}`);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={threadRef} className="min-h-0 flex-1 overflow-y-auto">
        <ul className="space-y-3 p-3">
          <Intro />
          {entries.map((entry, index) => (
            <EntryBubble key={`${String(index)}-${entry.role}`} entry={entry} />
          ))}
          {pending && <li className="text-xs text-muted-foreground">답변 기다리는 중…</li>}
        </ul>
      </div>
      {hint.error !== null && <p className="px-3 pt-2 text-xs text-destructive">오류: {hint.error}</p>}
      <ProblemHintPicker
        sections={session.problem.discoverable}
        hints={session.hints}
        disabled={finished || pending || hint.pendingQuestion !== null}
        onTake={(section) => void hint.takeHint(section)}
      />
      <ChatComposer
        value={draft}
        onChange={onDraftChange}
        attached={session.problem.discoverable.length > 0}
        placeholder="코딩 에이전트에게 요청하기 (Enter 전송, Shift+Enter 줄바꿈)"
        submitLabel="코딩 에이전트에게 보내기"
        notice={finished ? '최종 제출 후에는 질문할 수 없습니다.' : null}
        inputDisabled={finished}
        sendDisabled={pending}
        onSend={(message) => void send(message)}
      />
    </div>
  );
}
