import { Button } from '@wing/ui/components/button';
import { Textarea } from '@wing/ui/components/textarea';
import { cn } from '@wing/ui/lib/utils';

import { PseudonymText } from '@/features/interview/components/interview-parts';
import { PSEUDONYM_NOTICE } from '@/features/interview/constants/interview-stages';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import { type PendingExchange, useInterviewChat } from '@/features/interview/hooks/use-interview-chat';
import { useStepDraft } from '@/features/interview/hooks/use-step-draft';
import type { ChatMessage } from '@/features/interview/types/interview';

const MESSAGE_MAX = 4000;

function Bubble({ role, text, typing = false }: { role: ChatMessage['role']; text: string; typing?: boolean }) {
  return (
    <li className={cn('flex', role === 'user' ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] rounded-xl px-3 py-2 text-sm',
          role === 'user' ? 'bg-primary text-primary-foreground' : 'border bg-card',
        )}
      >
        {typing && text === '' ? (
          <span className="text-muted-foreground">쓰는 중…</span>
        ) : (
          <PseudonymText text={text} />
        )}
      </div>
    </li>
  );
}

function Messages({ messages, pending }: { messages: readonly ChatMessage[]; pending: PendingExchange | null }) {
  return (
    <ul className="flex max-h-[55svh] flex-col gap-2 overflow-y-auto rounded-lg border bg-muted/30 p-3">
      {messages.map((message, index) => (
        <Bubble key={message.message_id ?? String(index)} role={message.role} text={message.text} />
      ))}
      {pending !== null && (
        <>
          <Bubble role="user" text={pending.user} />
          <Bubble role="assistant" text={pending.assistant} typing />
        </>
      )}
    </ul>
  );
}

interface ChatStepProps {
  controller: InterviewController;
  step: number;
  messages: readonly ChatMessage[];
  stream: boolean;
}

export function ChatStep({ controller, step, messages, stream }: ChatStepProps) {
  const chat = useInterviewChat(controller, stream);
  const draft = useStepDraft(controller, step, { text: '' });
  const disabled = controller.busy !== null || controller.readOnly;
  const submit = () => {
    const text = draft.values.text.trim();
    if (text === '') {
      return;
    }
    draft.cancelSave();
    void chat.send(text).then((sent) => {
      if (sent) {
        draft.reset({ text: '' });
      }
    });
  };
  return (
    <div className="flex flex-col gap-3">
      <Messages messages={messages} pending={chat.pending} />
      <Textarea
        rows={3}
        maxLength={MESSAGE_MAX}
        disabled={disabled}
        placeholder="답을 적으세요. 모르면 '미정'이라고 적어도 됩니다."
        value={draft.values.text}
        onChange={(event) => {
          draft.change('text', event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            submit();
          }
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" disabled={disabled || draft.values.text.trim() === ''} onClick={submit}>
          보내기
        </Button>
        <span className="text-xs text-muted-foreground">Ctrl/⌘ + Enter · {PSEUDONYM_NOTICE}</span>
      </div>
    </div>
  );
}
