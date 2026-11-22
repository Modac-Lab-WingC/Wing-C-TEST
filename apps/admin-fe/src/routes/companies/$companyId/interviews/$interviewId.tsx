import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';

import { getInterview } from '@/features/interview/api/interviews';
import { InterviewWorkspace } from '@/features/interview/components/interview-workspace';
import { FeatureTask } from '@/features/spec/components/feature-task';
import { IncidentTask } from '@/features/spec/components/incident-task';
import { TaskApiLoadError } from '@/shared/ui/task-api-load-error';

export const Route = createFileRoute('/companies/$companyId/interviews/$interviewId')({
  loader: async ({ params, abortController }) => ({
    interview: await getInterview(params.interviewId, abortController.signal),
    loadedAt: Date.now(),
  }),
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const { interview, loadedAt } = Route.useLoaderData();
  const { companyId } = Route.useParams();
  const navigate = useNavigate();
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-6">
      <Link
        to="/companies/$companyId"
        params={{ companyId }}
        hash="company-interviews"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← {companyId}
      </Link>
      <InterviewWorkspace
        key={`${interview.interview_id}:${String(loadedAt)}`}
        initial={interview}
        onDeleted={() => {
          void navigate({ to: '/companies/$companyId', params: { companyId }, hash: 'company-interviews' });
        }}
        renderTask={(task) =>
          task.task_kind === 'feature' ? <FeatureTask task={task} /> : <IncidentTask task={task} />
        }
      />
    </main>
  );
}
