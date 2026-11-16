import { FileQuestion, Lightbulb } from 'lucide-react';

import type { ExamSession } from '@/features/exam/types/exam';
import { MarkdownView } from '@/shared/ui/markdown-view';

export function FacilitatorThread({ session }: { session: ExamSession }) {
  return (
    <>
      {session.questions.map((item, index) => (
        <li key={`${String(index)}-${item.question}`} className="space-y-1.5">
          <div className="flex justify-end">
            {item.hint ? (
              <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                <Lightbulb className="size-3.5" />
                {item.question}
              </span>
            ) : (
              <div className="max-w-[90%] rounded-lg border border-primary px-3 py-2 text-sm break-words whitespace-pre-wrap">
                {item.question}
              </div>
            )}
          </div>
          <div className="flex items-start gap-2">
            <FileQuestion className="mt-2 size-4 shrink-0 text-muted-foreground" />
            <div className="max-w-[90%] min-w-0 rounded-lg bg-secondary px-3 py-2 text-sm break-words">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                {item.hint ? '힌트' : '문제정의 에이전트 답변'}
              </span>
              <MarkdownView source={item.answer} size="chat" />
            </div>
          </div>
        </li>
      ))}
    </>
  );
}
