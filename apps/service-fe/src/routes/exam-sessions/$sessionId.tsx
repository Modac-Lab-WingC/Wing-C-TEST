import { createFileRoute } from '@tanstack/react-router';

import { ExamWorkbench } from '@/features/exam/components/exam-workbench';

export const Route = createFileRoute('/exam-sessions/$sessionId')({
  component: RouteComponent,
});

function RouteComponent() {
  const { sessionId } = Route.useParams();
  return <ExamWorkbench key={sessionId} sessionId={sessionId} />;
}
