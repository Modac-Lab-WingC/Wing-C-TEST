import type {
  ApprovalDecision,
  PostingProfile,
  RunAccepted,
  RunPage,
  RunStatus,
  RunView,
  TaskSpec,
} from '@/features/spec/types/spec';
import { postingName } from '@/features/spec/utils/posting-name';
import { loadRecentRuns, postingLabelOf, rememberPostingLabel } from '@/features/spec/utils/recent-runs';
import {
  isTaskApiNotFound,
  isTaskApiUnauthorized,
  requireTaskApiLogin,
  taskApiGet,
  taskApiPostForm,
  taskApiPostJson,
} from '@/shared/api/task-api-client';

function runPath(runId: string, resource = ''): string {
  return `/runs/${encodeURIComponent(runId)}${resource}`;
}

export function getRun(runId: string, signal?: AbortSignal): Promise<RunView> {
  return taskApiGet<RunView>(runPath(runId), signal);
}

export function getPosting(postingId: string, signal?: AbortSignal): Promise<PostingProfile> {
  return taskApiGet<PostingProfile>(`/postings/${encodeURIComponent(postingId)}`, signal);
}

async function specOf(view: RunView): Promise<TaskSpec | null> {
  if (view.status !== 'done') {
    return view.spec ?? null;
  }
  return taskApiGet<TaskSpec>(runPath(view.run_id, '/spec')).catch(() => view.spec ?? null);
}

export async function getRunPage(runId: string): Promise<RunPage | null> {
  try {
    const view = await getRun(runId);
    const spec = await specOf(view);
    const posting = spec === null ? null : await getPosting(spec.posting_id).catch(() => null);
    if (spec !== null && posting !== null) {
      rememberPostingLabel(spec.posting_id, postingName(posting));
    }
    return { view, spec, posting, loadedAt: Date.now() };
  } catch (error) {
    if (isTaskApiNotFound(error)) {
      return null;
    }
    throw error;
  }
}

export function approveRun(runId: string, decision: ApprovalDecision): Promise<RunAccepted> {
  return taskApiPostJson<RunAccepted>(runPath(runId, '/approve'), decision);
}

export interface RecentRunRow {
  runId: string;
  label: string;
  at: string;
  status: RunStatus | null;
}

async function statusOf(runId: string): Promise<RunStatus | null> {
  try {
    return (await getRun(runId)).status;
  } catch (error) {
    if (isTaskApiUnauthorized(error)) {
      throw error;
    }
    return null;
  }
}

export function getRecentRunRows(): Promise<RecentRunRow[]> {
  requireTaskApiLogin();
  return Promise.all(
    loadRecentRuns().map(async (run) => ({
      runId: run.runId,
      label: postingLabelOf(run.postingId),
      at: run.at,
      status: await statusOf(run.runId),
    })),
  );
}

export function createRun(postingId: string, resume: File): Promise<RunAccepted> {
  const form = new FormData();
  form.append('posting_id', postingId);
  form.append('resumes', resume, resume.name);
  return taskApiPostForm<RunAccepted>('/runs', form);
}
