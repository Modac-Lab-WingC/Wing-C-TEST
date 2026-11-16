import { ChatComposer } from '@/features/exam/components/chat-composer';
import { ProblemHintPicker } from '@/features/exam/components/problem-hint-picker';
import { FacilitatorThread } from '@/features/exam/components/facilitator-thread';
import type { AssistantPanelState } from '@/features/exam/hooks/use-assistant-panel-state';
import { useScrollToBottom } from '@/features/exam/hooks/use-scroll-to-bottom';
import type { ExamSession } from '@/features/exam/types/exam';
import { isFinished } from '@/features/exam/utils/stage-labels';

interface ProblemAgentChatProps {
  session: ExamSession;
  problem: AssistantPanelState['problem'];
  draft: string;
  onDraftChange: (value: string) => void;
}

function Intro() {
  return (
    <li className="space-y-1 text-xs leading-relaxed text-muted-foreground">
      <p>문제·요구사항에 대한 질문에만 답해요. 코드 작성·수정은 윙크 코딩 에이전트 탭에서 요청하세요.</p>
      <p>요구 사항·수용 기준·API 계약은 물어본 만큼 알려 드리고, 알게 된 내용은 왼쪽 문제 탭에 쌓여요.</p>
      <p>자료는 왼쪽 자료 탭에서 요청하세요.</p>
    </li>
  );
}

function PendingQuestion({ question }: { question: string }) {
  return (
    <li className="space-y-1.5">
      <div className="flex justify-end">
        <div className="max-w-[90%] rounded-lg border border-primary px-3 py-2 text-sm break-words whitespace-pre-wrap">
          {question}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">답변 기다리는 중…</p>
    </li>
  );
}

export function ProblemAgentChat({ session, problem, draft, onDraftChange }: ProblemAgentChatProps) {
  const { pendingQuestion, error, ask, takeHint } = problem;
  const finished = isFinished(session);
  const threadRef = useScrollToBottom<HTMLDivElement>(
    `${String(session.questions.length)}:${pendingQuestion ?? ''}:${error ?? ''}`,
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={threadRef} className="min-h-0 flex-1 overflow-y-auto">
        <ul className="space-y-3 p-3">
          <Intro />
          <FacilitatorThread session={session} />
          {pendingQuestion !== null && <PendingQuestion question={pendingQuestion} />}
          {error !== null && <li className="text-xs text-destructive">오류: {error}</li>}
        </ul>
      </div>
      <ProblemHintPicker
        sections={session.problem.discoverable}
        hints={session.hints}
        disabled={finished || pendingQuestion !== null}
        onTake={(section) => void takeHint(section)}
      />
      <ChatComposer
        value={draft}
        onChange={onDraftChange}
        attached={session.problem.discoverable.length > 0}
        placeholder="문제·요구사항에 대해 질문하기 (Enter 전송, Shift+Enter 줄바꿈)"
        submitLabel="문제정의 에이전트에게 보내기"
        notice={finished ? '최종 제출 후에는 질문할 수 없습니다.' : null}
        inputDisabled={finished}
        sendDisabled={pendingQuestion !== null}
        onSend={(message) => void ask(message)}
      />
    </div>
  );
}
