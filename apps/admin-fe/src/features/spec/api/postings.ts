import type { ConfirmRequest, ConfirmResponse, PostingHit, SuggestResponse } from '@/features/spec/types/spec';
import { taskApiGet, taskApiPostForm, taskApiPostJson } from '@/shared/api/task-api-client';

export const POSTING_SEARCH_LIMIT = 20;

export function searchPostings(query: string, pilotOnly: boolean, signal?: AbortSignal): Promise<PostingHit[]> {
  const params = new URLSearchParams({
    q: query.trim(),
    pilot_only: String(pilotOnly),
    limit: String(POSTING_SEARCH_LIMIT),
  });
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
