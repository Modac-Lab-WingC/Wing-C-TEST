import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Textarea } from '@wing/ui/components/textarea';
import { cn } from '@wing/ui/lib/utils';
import { Bot, SendHorizontal, UserRound } from 'lucide-react';
import { useState, type KeyboardEvent, type ReactNode } from 'react';

import type { ChatTarget, ExamSession } from '@/features/exam/types/exam';
import { isFinished } from '@/features/exam/utils/stage-labels';

interface AssistantComposerProps {
  session: ExamSession;
  pending: boolean;
  onSend: (target: ChatTarget, message: string) => void;
}

const PLACEHOLDERS: Record<ChatTarget, string> = {
  assistant: 'AI 도우미에게 질문하기 (Enter 전송, Shift+Enter 줄바꿈)',
  facilitator: '요구사항에 대해 진행자에게 질문하기 (Enter 전송)',
};

function TargetButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <Button
      size="xs"
      variant={active ? 'default' : 'ghost'}
      className={cn(!active && 'text-muted-foreground')}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

export function AssistantComposer({ session, pending, onSend }: AssistantComposerProps) {
  const [target, setTarget] = useState<ChatTarget>('assistant');
  const [draft, setDraft] = useState('');
  const questionsExhausted = session.remainingQuestions === 0;
  const finished = isFinished(session);
  const blocked = finished || pending || (target === 'facilitator' && questionsExhausted);

  const submit = () => {
    const message = draft.trim();
    if (message === '' || blocked) {
      return;
    }
    setDraft('');
    onSend(target, message);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="space-y-2 border-t p-3">
      <div className="flex items-center gap-1">
        <TargetButton
          active={target === 'assistant'}
          onClick={() => {
            setTarget('assistant');
          }}
        >
          <Bot data-icon="inline-start" />
          AI에게
        </TargetButton>
        <TargetButton
          active={target === 'facilitator'}
          onClick={() => {
            setTarget('facilitator');
          }}
        >
          <UserRound data-icon="inline-start" />
          진행자에게
        </TargetButton>
        <Badge variant={questionsExhausted ? 'destructive' : 'secondary'} className="ml-auto">
          진행자 질문 {session.remainingQuestions}/{session.questionLimit}
        </Badge>
      </div>
      {target === 'facilitator' && (
        <p className="text-xs text-muted-foreground">
          {questionsExhausted
            ? '진행자 질문 횟수를 모두 사용했습니다.'
            : `진행자에게는 요구사항 질문을 최대 ${String(session.questionLimit)}번만 할 수 있습니다. 보내면 1번이 차감됩니다.`}
        </p>
      )}
      <Textarea
        value={draft}
        rows={3}
        disabled={target === 'facilitator' && questionsExhausted}
        placeholder={PLACEHOLDERS[target]}
        onChange={(event) => {
          setDraft(event.target.value);
        }}
        onKeyDown={onKeyDown}
      />
      <Button size="sm" className="w-full" disabled={blocked || draft.trim() === ''} onClick={submit}>
        <SendHorizontal data-icon="inline-start" />
        {target === 'facilitator' ? '진행자에게 보내기' : 'AI에게 보내기'}
      </Button>
    </div>
  );
}
