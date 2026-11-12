import { UserRound } from 'lucide-react';

import type { ExamSession } from '@/features/exam/types/exam';

export function FacilitatorThread({ session }: { session: ExamSession }) {
  return (
    <>
      {session.questions.map((item, index) => (
        <li key={`${String(index)}-${item.question}`} className="space-y-1.5">
          <div className="flex justify-end">
            <div className="max-w-[90%] rounded-lg border border-primary px-3 py-2 text-sm break-words whitespace-pre-wrap">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                진행자에게 질문 {index + 1}/{session.questionLimit}
              </span>
              {item.question}
            </div>
          </div>
          <div className="flex items-start gap-2">
            <UserRound className="mt-2 size-4 shrink-0 text-muted-foreground" />
            <div className="max-w-[90%] rounded-lg bg-secondary px-3 py-2 text-sm break-words whitespace-pre-wrap">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">진행자 답변</span>
              {item.answer}
            </div>
          </div>
        </li>
      ))}
    </>
  );
}
