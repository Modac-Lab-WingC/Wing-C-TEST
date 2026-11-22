import { createFileRoute } from '@tanstack/react-router';

import { getInterview } from '@/features/interview/api/interviews';
import { InterviewWorkspace } from '@/features/interview/components/interview-workspace';
import { FeatureTask } from '@/features/spec/components/feature-task';
import { IncidentTask } from '@/features/spec/components/incident-task';
import { TaskApiLoadError } from '@/shared/ui/task-api-load-error';
import { Page } from '@/shared/ui/page';

export const Route = createFileRoute('/companies/$companyId/interviews/$interviewId')({
  staticData: {
    breadcrumb: (params) => [
      { label: '회사', to: '/companies' },
      {
        label: params.companyId ?? '',
        to: '/companies/$companyId',
        companyId: params.companyId ?? '',
        tab: 'interviews',
      },
      { label: '인터뷰' },
    ],
  },
  loader: async ({ params, abortController }) => ({
    interview: await getInterview(params.interviewId, abortController.signal),
    loadedAt: Date.now(),
  }),
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const { interview, loadedAt } = Route.useLoaderData();
  return (
    <Page>
      <InterviewWorkspace
        key={`${interview.interview_id}:${String(loadedAt)}`}
        initial={interview}
        renderTask={(task) =>
          task.task_kind === 'feature' ? <FeatureTask task={task} /> : <IncidentTask task={task} />
        }
      />
    </Page>
  );
}
