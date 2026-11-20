import type {
  CareerLevelOut,
  ConfirmRequest,
  ConfirmResponse,
  PostingHit,
  PostingTask,
  SuggestResponse,
} from '@/features/spec/types/spec';
import { taskApiGet, taskApiPostForm, taskApiPostJson, taskApiPutJson } from '@/shared/api/task-api-client';
import type { CareerLevel } from '@/shared/types/career-level';

export const POSTING_SEARCH_LIMIT = 20;

export function searchPostings(query: string, pilotOnly: boolean, signal?: AbortSignal): Promise<PostingHit[]> {
  const params = new URLSearchParams({
    q: query.trim(),
    pilot_only: String(pilotOnly),
    limit: String(POSTING_SEARCH_LIMIT),
  });
  return taskApiGet<PostingHit[]>(`/postings?${params.toString()}`, signal);
}

export function searchCompanyPostings(company: string, query: string, signal?: AbortSignal): Promise<PostingHit[]> {
  const params = new URLSearchParams({ company, q: query.trim(), pilot_only: 'false' });
  return taskApiGet<PostingHit[]>(`/postings?${params.toString()}`, signal);
}

export interface SuggestInput {
  company: string;
  title: string;
  body: { kind: 'text'; text: string } | { kind: 'file'; file: File };
}

export function suggestPosting({ company, title, body }: SuggestInput): Promise<SuggestResponse> {
  const form = new FormData();
  form.append('company', company.trim());
  form.append('title', title.trim());
  if (body.kind === 'file') {
    form.append('file', body.file, body.file.name);
  } else {
    form.append('text', body.text.trim());
  }
  return taskApiPostForm<SuggestResponse>('/postings/suggest', form);
}

export function confirmPosting(request: ConfirmRequest): Promise<ConfirmResponse> {
  return taskApiPostJson<ConfirmResponse>('/postings', request);
}

export interface PostingCompanyOut {
  readonly posting_id: string;
  readonly company: string | null;
}

export function setPostingCompany(
  postingId: string,
  company: string | null,
  setBy: string,
): Promise<PostingCompanyOut> {
  return taskApiPutJson<PostingCompanyOut>(`/postings/${encodeURIComponent(postingId)}/company`, {
    company: company === null ? null : company.trim(),
    set_by: setBy.trim(),
  });
}

export function setPostingCareerLevel(
  postingId: string,
  careerLevel: CareerLevel | null,
  setBy: string,
): Promise<CareerLevelOut> {
  return taskApiPutJson<CareerLevelOut>(`/postings/${encodeURIComponent(postingId)}/career-level`, {
    career_level: careerLevel,
    set_by: setBy.trim(),
  });
}

export function getPostingTasks(postingId: string, signal?: AbortSignal): Promise<PostingTask[]> {
  return taskApiGet<PostingTask[]>(`/postings/${encodeURIComponent(postingId)}/tasks`, signal);
}
