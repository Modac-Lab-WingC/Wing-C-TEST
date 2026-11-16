import { createFileRoute } from '@tanstack/react-router';

import { ExamWorkbench } from '@/features/exam/components/exam-workbench';
import { NarrowScreenNotice } from '@/features/exam/components/narrow-screen-notice';
import { useDocumentTheme } from '@/shared/hooks/use-document-theme';
import { useIdeTheme, type IdeTheme } from '@/shared/hooks/use-ide-theme';

const IDE_THEME_CLASSES: Record<IdeTheme, readonly string[]> = {
  dark: ['dark', 'ide'],
  light: ['ide-light'],
};

export const Route = createFileRoute('/exam-sessions/$sessionId')({
  component: RouteComponent,
});

function RouteComponent() {
  const { sessionId } = Route.useParams();
  const { theme } = useIdeTheme();
  useDocumentTheme(IDE_THEME_CLASSES[theme]);
  return (
    <>
      <NarrowScreenNotice />
      <div className="h-full max-lg:hidden">
        <ExamWorkbench key={sessionId} sessionId={sessionId} />
      </div>
    </>
  );
}
