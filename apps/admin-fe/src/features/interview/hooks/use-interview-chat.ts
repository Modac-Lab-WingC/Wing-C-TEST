import { useState } from 'react';

import { sendMessage, streamMessage } from '@/features/interview/api/interviews';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { Interview } from '@/features/interview/types/interview';
import { TaskApiError, type TaskApiStreamEvent } from '@/shared/api/task-api-client';

const STREAM_ERROR_STATUS = 503;

export interface PendingExchange {
  user: string;
  assistant: string;
}

function textOf(data: unknown): string | null {
  if (typeof data === 'object' && data !== null && 'text' in data) {
    const { text } = data;
    return typeof text === 'string' ? text : null;
  }
  return null;
}

function streamError(data: unknown): TaskApiError {
  const record = typeof data === 'object' && data !== null ? (data as { code?: unknown; message?: unknown }) : {};
  const code = typeof record.code === 'string' ? record.code : 'service_unavailable';
  const message = typeof record.message === 'string' ? record.message : 'AI 답을 쓰지 못했습니다.';
  return new TaskApiError(STREAM_ERROR_STATUS, message, code);
}

export function useInterviewChat(controller: InterviewController, stream: boolean) {
  const [pending, setPending] = useState<PendingExchange | null>(null);
  const interviewId = controller.interview.interview_id;

  const handle = (event: TaskApiStreamEvent, text: string, done: (next: Interview) => void) => {
    if (event.event === 'accepted') {
      setPending((previous) => ({ user: textOf(event.data) ?? text, assistant: previous?.assistant ?? '' }));
    } else if (event.event === 'assistant') {
      setPending((previous) => ({ user: previous?.user ?? text, assistant: textOf(event.data) ?? '' }));
    } else if (event.event === 'done') {
      done(event.data as Interview);
    } else if (event.event === 'error') {
      throw streamError(event.data);
    }
  };

  const fallback = (text: string, messageId: string): Promise<boolean> =>
    controller.run('답을 보내는 중', (revision) => sendMessage(interviewId, { text, revision, message_id: messageId }));

  const streamOnce = (text: string, messageId: string): Promise<boolean> => {
    let finished = false;
    const attempt = (): Promise<boolean> => {
      controller.setBusy({ label: 'AI 가 다음 질문을 쓰는 중', since: Date.now() });
      controller.clearError();
      setPending({ user: text, assistant: '' });
      const body = { text, revision: controller.revision(), message_id: messageId };
      return streamMessage(interviewId, body, (event) => {
        handle(event, text, (next) => {
          finished = true;
          controller.apply(next);
        });
      })
        .then(() => {
          if (!finished) {
            controller.reload(null);
          }
          return true;
        })
        .catch((reason: unknown) => {
          if (!(reason instanceof TaskApiError) && !finished) {
            return fallback(text, messageId);
          }
          controller.fail(reason, () => void attempt());
          return false;
        })
        .finally(() => {
          controller.setBusy(null);
          setPending(null);
        });
    };
    return attempt();
  };

  const send = (text: string): Promise<boolean> => {
    const messageId = crypto.randomUUID();
    if (stream) {
      return streamOnce(text, messageId);
    }
    return fallback(text, messageId);
  };

  return { pending, send };
}
