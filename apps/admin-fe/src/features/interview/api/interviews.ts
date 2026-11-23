import type {
  AnswerDraft,
  ApprovalView,
  ApproveRequest,
  CompetencyOptions,
  GenerationView,
  IncidentSources,
  Interview,
  InterviewBuild,
  InterviewSummary,
  PublicIncident,
  RevisionRequest,
  StepDraft,
  SuccessRequest,
  TrapRequest,
} from '@/features/interview/types/interview';
import {
  taskApiDelete,
  taskApiGet,
  taskApiPatchJson,
  taskApiPostJson,
  taskApiPostStream,
  type TaskApiStreamEvent,
} from '@/shared/api/task-api-client';

function interviewPath(interviewId: string, resource = ''): string {
  return `/interviews/${encodeURIComponent(interviewId)}${resource}`;
}

type Revised<T> = T & { revision: number };

export function listInterviews(company: string, signal?: AbortSignal): Promise<InterviewSummary[]> {
  return taskApiGet<InterviewSummary[]>(`/interviews?${new URLSearchParams({ company }).toString()}`, signal);
}

export function deleteInterview(interviewId: string): Promise<void> {
  return taskApiDelete(interviewPath(interviewId));
}

export function startInterview(postingId: string): Promise<Interview> {
  return taskApiPostJson<Interview>('/interviews', { posting_id: postingId });
}

export function getInterview(interviewId: string, signal?: AbortSignal): Promise<Interview> {
  return taskApiGet<Interview>(interviewPath(interviewId), signal);
}

export interface MessageBody {
  text: string;
  revision: number;
  message_id: string;
}

export function sendMessage(interviewId: string, body: MessageBody): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/messages'), body);
}

export function streamMessage(
  interviewId: string,
  body: MessageBody,
  onEvent: (event: TaskApiStreamEvent) => void,
): Promise<void> {
  return taskApiPostStream(interviewPath(interviewId, '/messages/stream'), body, onEvent);
}

export function sendProject(interviewId: string, body: Revised<{ text: string }>): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/project'), body);
}

export function getIncidentSources(interviewId: string, signal?: AbortSignal): Promise<IncidentSources> {
  return taskApiGet<IncidentSources>(interviewPath(interviewId, '/incident/sources'), signal);
}

export function chooseIncidentSource(
  interviewId: string,
  body: Revised<{ source: IncidentSources['incident_source']; incident_id?: string }>,
): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/incident/source'), body);
}

export function sendTrap(interviewId: string, body: TrapRequest): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/trap'), body);
}

export function sendSuccess(interviewId: string, body: SuccessRequest): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/success'), body);
}

export function validateIncident(interviewId: string, body: Revised<{ incident: PublicIncident }>): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/incident/validate'), body);
}

export function confirmIncident(
  interviewId: string,
  body: Revised<{ incident: PublicIncident; reviewer: string }>,
): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/incident/confirm'), body);
}

export function getCompetencyOptions(interviewId: string, signal?: AbortSignal): Promise<CompetencyOptions> {
  return taskApiGet<CompetencyOptions>(interviewPath(interviewId, '/competencies'), signal);
}

export function selectCompetencies(
  interviewId: string,
  body: Revised<{ competency_ids: string[] }>,
): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/competencies'), body);
}

export function generateTask(interviewId: string, body: Revised<{ competency_ids: string[] }>): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/generate'), body);
}

export function getGeneration(interviewId: string, signal?: AbortSignal): Promise<GenerationView> {
  return taskApiGet<GenerationView>(interviewPath(interviewId, '/generation'), signal);
}

export function resumeGeneration(interviewId: string, body: { revision: number }): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/generation/resume'), body);
}

export function saveAnswers(
  interviewId: string,
  body: Revised<{ answers: Record<string, string> }>,
): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/answers'), body);
}

export function draftAnswer(
  interviewId: string,
  questionId: string,
  body: Revised<{ question: string }>,
): Promise<AnswerDraft> {
  return taskApiPostJson<AnswerDraft>(
    interviewPath(interviewId, `/answers/${encodeURIComponent(questionId)}/draft`),
    body,
  );
}

export function reviseInterview(interviewId: string, body: RevisionRequest): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/revise'), body);
}

export function saveDrafts(
  interviewId: string,
  body: { draft_revision: number; steps: Record<string, StepDraft> },
): Promise<Interview> {
  return taskApiPatchJson<Interview>(interviewPath(interviewId, '/drafts'), body);
}

export function discardInterview(interviewId: string): Promise<Interview> {
  return taskApiPostJson<Interview>(interviewPath(interviewId, '/discard'), {});
}

export function getApproval(interviewId: string, signal?: AbortSignal): Promise<ApprovalView> {
  return taskApiGet<ApprovalView>(interviewPath(interviewId, '/approval'), signal);
}

export function approveInterview(interviewId: string, body: ApproveRequest): Promise<ApprovalView | Interview> {
  return taskApiPostJson<ApprovalView | Interview>(interviewPath(interviewId, '/approve'), body);
}

export function requestInterviewBuild(
  interviewId: string,
  body: Revised<{ requested_by: string }>,
): Promise<InterviewBuild> {
  return taskApiPostJson<InterviewBuild>(interviewPath(interviewId, '/builds'), body);
}
