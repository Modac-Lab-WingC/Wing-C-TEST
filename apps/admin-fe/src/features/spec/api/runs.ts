import type {
  ApprovalDecision,
  PostingProfile,
  RecentRunRow,
  RecentRuns,
  RunAccepted,
  RunListItem,
  RunPage,
  RunView,
  TaskSpec,
} from '@/features/spec/types/spec';
import { knownPostingLabel, postingLabelOf, rememberPostingLabel } from '@/features/spec/utils/posting-labels';
import { postingName } from '@/features/spec/utils/posting-name';
import {
  isTaskApiNotFound,
  isTaskApiUnauthorized,
  taskApiDelete,
  taskApiGet,
  taskApiPostForm,
  taskApiPostJson,
} from '@/shared/api/task-api-client';
import type { CareerLevel } from '@/shared/types/career-level';
import { mapInBatches } from '@/shared/utils/map-in-batches';

const POSTING_LOOKUP_BATCH = 4;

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

export function deleteRun(runId: string): Promise<void> {
  return taskApiDelete(runPath(runId));
}

export function resumeRun(runId: string): Promise<RunAccepted> {
  return taskApiPostJson<RunAccepted>(runPath(runId, '/resume'), {});
}

async function postingNameOf(postingId: string): Promise<string> {
  try {
    const name = postingName(await getPosting(postingId));
    rememberPostingLabel(postingId, name);
    return name;
  } catch (error) {
    if (isTaskApiUnauthorized(error)) {
      throw error;
    }
    return postingId;
  }
}

async function postingLabels(runs: RunListItem[]): Promise<Map<string, string>> {
  const ids = [...new Set(runs.flatMap((run) => (run.posting_id ? [run.posting_id] : [])))];
  const unknown = ids.filter((id) => knownPostingLabel(id) === null);
  const fetched = await mapInBatches(
    unknown,
    POSTING_LOOKUP_BATCH,
    async (id) => [id, await postingNameOf(id)] as const,
  );
  const labels = new Map(fetched);
  return new Map(ids.map((id) => [id, labels.get(id) ?? postingLabelOf(id)]));
}

export function getRunItems(company?: string): Promise<RunListItem[]> {
  return taskApiGet<RunListItem[]>(company === undefined ? '/runs' : `/runs?company=${encodeURIComponent(company)}`);
}

export async function labelRuns(runs: RunListItem[]): Promise<RecentRunRow[]> {
  const labels = await postingLabels(runs);
  return runs.map((run) => ({
    run,
    postingLabel: run.posting_id ? (labels.get(run.posting_id) ?? run.posting_id) : '공고 정보 없음',
  }));
}

export async function getRecentRuns(company?: string): Promise<RecentRuns> {
  const rows = await labelRuns(await getRunItems(company));
  return { rows };
}

export interface NewRunInput {
  postingId: string;
  resume: File;
  careerLevel: CareerLevel | null;
  commonId: string | null;
}

export function createRun({ postingId, resume, careerLevel, commonId }: NewRunInput): Promise<RunAccepted> {
  const form = new FormData();
  form.append('posting_id', postingId);
  form.append('resumes', resume, resume.name);
  if (careerLevel !== null) {
    form.append('career_level', careerLevel);
  }
  if (commonId !== null) {
    form.append('common_id', commonId);
  }
  return taskApiPostForm<RunAccepted>('/runs', form);
}
