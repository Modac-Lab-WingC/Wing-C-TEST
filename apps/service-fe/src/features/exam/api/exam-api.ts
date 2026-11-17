import type {
  AssistantHistoryEntry,
  AssistantReply,
  ChatTurn,
  ExamSession,
  ExamStage,
  ExamSummary,
  PreviewServer,
  PublicCheckReport,
  MaterialItem,
  PreviewRequest,
  PreviewResponse,
  TerminalResult,
  WorkspaceFile,
  WorkspaceFileEntry,
} from '@/features/exam/types/exam';
import { getJson, sendJson } from '@/features/exam/api/session-http';
import { latestSessionTokenOf, rememberSessionAccess, sessionTokenHeaders } from '@/features/exam/utils/session-access';

type StartedExamSession = ExamSession & { accessToken: string };

function sessionPath(sessionId: string, suffix = ''): string {
  return `/exam-sessions/${encodeURIComponent(sessionId)}${suffix}`;
}

export function listExams(signal?: AbortSignal): Promise<ExamSummary[]> {
  return getJson<ExamSummary[]>('/exams', { signal });
}

export async function getExamReadme(examId: string, signal?: AbortSignal): Promise<string> {
  const body = await getJson<{ readme: string }>(`/exams/${encodeURIComponent(examId)}/readme`, { signal });
  return body.readme;
}

export async function startExam(examId: string, candidateId: string): Promise<ExamSession> {
  const { accessToken, ...session } = await sendJson<StartedExamSession>(
    'POST',
    `/exams/${encodeURIComponent(examId)}/sessions`,
    { candidateId },
  );
  rememberSessionAccess({ sessionId: session.id, examId, candidateId, token: accessToken });
  return session;
}

export async function getLatestSession(
  examId: string,
  candidateId: string,
  signal?: AbortSignal,
): Promise<ExamSession | null> {
  const token = latestSessionTokenOf(examId, candidateId);
  if (token === null) {
    return null;
  }
  const query = `candidateId=${encodeURIComponent(candidateId)}`;
  return getJson<ExamSession>(`/exams/${encodeURIComponent(examId)}/sessions/latest?${query}`, {
    signal,
    headers: sessionTokenHeaders(token),
  });
}

export function getExamSession(sessionId: string, signal?: AbortSignal): Promise<ExamSession> {
  return getJson<ExamSession>(sessionPath(sessionId), { signal });
}

export function requestMaterial(
  sessionId: string,
  materialId: string,
  stage: ExamStage,
): Promise<{ material: MaterialItem; remaining: number | null }> {
  return sendJson('POST', sessionPath(sessionId, '/materials'), { materialId, stage });
}

export function askFacilitator(
  sessionId: string,
  question: string,
): Promise<{ answer: string; revealedUnitIds: string[] }> {
  return sendJson('POST', sessionPath(sessionId, '/questions'), { question });
}

export function requestProblemHint(sessionId: string): Promise<{ answer: string; revealedUnitIds: string[] }> {
  return sendJson('POST', sessionPath(sessionId, '/hints'), {});
}

export function listWorkspaceFiles(sessionId: string, signal?: AbortSignal): Promise<WorkspaceFileEntry[]> {
  return getJson<WorkspaceFileEntry[]>(sessionPath(sessionId, '/files'), { signal });
}

export function readWorkspaceFile(sessionId: string, path: string): Promise<WorkspaceFile> {
  return getJson<WorkspaceFile>(sessionPath(sessionId, `/file?path=${encodeURIComponent(path)}`));
}

export function writeWorkspaceFile(sessionId: string, path: string, content: string): Promise<void> {
  return sendJson<undefined>('PUT', sessionPath(sessionId, '/file'), { path, content });
}

export function checkPublicCriteria(sessionId: string): Promise<PublicCheckReport> {
  return sendJson<PublicCheckReport>('POST', sessionPath(sessionId, '/public-checks'));
}

export interface SubmissionReceipt {
  stage: ExamStage;
  final: boolean;
  submittedAt: string;
  finishedAt: string | null;
}

export function submitStage(sessionId: string, stage: ExamStage): Promise<SubmissionReceipt> {
  return sendJson<SubmissionReceipt>('POST', sessionPath(sessionId, '/submissions'), { stage, final: false });
}

export function submitFinal(sessionId: string): Promise<SubmissionReceipt> {
  return sendJson<SubmissionReceipt>('POST', sessionPath(sessionId, '/submissions'), {
    stage: 'stage2',
    final: true,
  });
}

export function chatWithAssistant(
  sessionId: string,
  body: { message: string; history: ChatTurn[]; activeFile: string | null },
): Promise<AssistantReply> {
  return sendJson<AssistantReply>('POST', sessionPath(sessionId, '/assistant'), body);
}

export function createWorkspaceFile(sessionId: string, path: string): Promise<void> {
  return sendJson<undefined>('POST', sessionPath(sessionId, '/files/create'), { path });
}

export function deleteWorkspacePath(sessionId: string, path: string): Promise<void> {
  return sendJson<undefined>('POST', sessionPath(sessionId, '/files/delete'), { path });
}

export function moveWorkspacePath(sessionId: string, from: string, to: string): Promise<void> {
  return sendJson<undefined>('POST', sessionPath(sessionId, '/files/move'), { from, to });
}

export function copyWorkspacePath(sessionId: string, from: string, to: string): Promise<void> {
  return sendJson<undefined>('POST', sessionPath(sessionId, '/files/copy'), { from, to });
}

export function sendPreviewRequest(sessionId: string, request: PreviewRequest): Promise<PreviewResponse> {
  return sendJson<PreviewResponse>('POST', sessionPath(sessionId, '/preview/requests'), request);
}

export function runTerminalCommand(sessionId: string, command: string): Promise<TerminalResult> {
  return sendJson<TerminalResult>('POST', sessionPath(sessionId, '/terminal'), { command });
}

export function startPreview(sessionId: string): Promise<PreviewServer> {
  return sendJson<PreviewServer>('POST', sessionPath(sessionId, '/preview'));
}

export function resetWorkspace(sessionId: string): Promise<void> {
  return sendJson<undefined>('POST', sessionPath(sessionId, '/files/reset'));
}

export function getAssistantHistory(sessionId: string, signal?: AbortSignal): Promise<AssistantHistoryEntry[]> {
  return getJson<AssistantHistoryEntry[]>(sessionPath(sessionId, '/assistant'), { signal });
}
