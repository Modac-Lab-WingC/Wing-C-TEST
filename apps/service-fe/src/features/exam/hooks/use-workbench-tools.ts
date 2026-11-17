import { usePreview, type PreviewState } from '@/features/exam/hooks/use-preview';
import { useTerminal, type TerminalState } from '@/features/exam/hooks/use-terminal';
import type { ExamSession } from '@/features/exam/types/exam';

export function useWorkbenchTools(
  session: ExamSession,
  saveAll: () => Promise<void>,
): { preview: PreviewState; terminal: TerminalState } {
  const preview = usePreview(session.id, saveAll);
  const terminal = useTerminal(session.id, saveAll, () => {
    if (session.workspace.kind === 'backend') {
      preview.attachApi();
    } else {
      void preview.start();
    }
  });
  return { preview, terminal };
}
