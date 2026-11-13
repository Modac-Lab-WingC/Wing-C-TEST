import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@wing/ui/components/dialog';
import { Skeleton } from '@wing/ui/components/skeleton';

import { getExamReadme } from '@/features/exam/api/exam-api';
import type { ExamSummary } from '@/features/exam/types/exam';
import { stagePlanLabel } from '@/features/exam/utils/exam-catalog';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import { MarkdownView } from '@/shared/ui/markdown-view';

interface ExamReadmeDialogProps {
  exam: ExamSummary | null;
  onClose: () => void;
}

function ReadmeBody({ examId }: { examId: string }) {
  const readme = useAsyncResource(`readme:${examId}`, (signal) => getExamReadme(examId, signal));
  if (readme.error !== null) {
    return <p className="text-sm text-destructive">과제 설명을 불러오지 못했습니다. {readme.error}</p>;
  }
  if (readme.data === null) {
    return (
      <div className="flex flex-col gap-2" aria-busy>
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
      </div>
    );
  }
  return <MarkdownView source={readme.data} />;
}

export function ExamReadmeDialog({ exam, onClose }: ExamReadmeDialogProps) {
  return (
    <Dialog
      open={exam !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="flex max-h-[85svh] flex-col gap-4 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{exam?.title}</DialogTitle>
          <DialogDescription>{exam === null ? '' : stagePlanLabel(exam)}</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">{exam !== null && <ReadmeBody examId={exam.id} />}</div>
      </DialogContent>
    </Dialog>
  );
}
