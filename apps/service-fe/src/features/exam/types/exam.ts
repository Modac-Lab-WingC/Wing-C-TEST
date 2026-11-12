export interface ExamSummary {
  id: string;
  title: string;
  timeLimitMin: number;
}

export interface MaterialSummary {
  id: string;
  title: string;
}

export interface MaterialItem extends MaterialSummary {
  content: string;
}

export interface StageMaterials {
  available: MaterialSummary[];
  received: MaterialItem[];
  remaining: number;
  limit: number;
}

export interface StageTwo {
  startedAt: string;
  timeLimitMin: number;
  scenario: string;
  deliverables: string[];
  materials: StageMaterials;
}

export interface ExamSession {
  id: string;
  examId: string;
  title: string;
  readme: string;
  stage: 'stage1' | 'stage2';
  startedAt: string;
  timeLimitMin: number;
  materials: StageMaterials;
  questions: Array<{ question: string; answer: string }>;
  remainingQuestions: number;
  questionLimit: number;
  stageTwo: StageTwo | null;
  submissions: number;
  stageTwoTimeLimitMin: number;
  lastCheck: { kind: 'test' | 'submit'; finishedAt: string; report: PublicCheckReport } | null;
  finishedAt: string | null;
  submittedStages: Array<'stage1' | 'stage2'>;
}

export type ExamStage = ExamSession['stage'];

export interface WorkspaceFileEntry {
  path: string;
  editable: boolean;
}

export interface WorkspaceFile extends WorkspaceFileEntry {
  content: string;
}

export interface TestCaseReport {
  file: string;
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  durationMs: number;
  failureMessage: string | null;
}

export interface TestRunReport {
  ok: boolean;
  typecheckOk: boolean;
  typecheckLog: string;
  totalDurationMs: number;
  cases: TestCaseReport[];
  log: string;
}

export interface PublicCheck {
  id: string;
  criterion: string;
  title: string;
  passed: boolean;
  durationMs: number;
  message: string | null;
}

export interface PublicCheckReport {
  setup: string;
  seconds: number;
  checks: PublicCheck[];
  hiddenTotal: number;
}

export interface FileEdit {
  path: string;
  content: string;
  summary: string;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AssistantReply {
  reply: string;
  blocked: boolean;
  edits: FileEdit[];
  facilitatorUsed: boolean;
}

export interface TerminalResult {
  command: string;
  exitCode: number;
  output: string;
  durationMs: number;
}

export interface PreviewServer {
  baseUrl: string;
  defaultPath: string;
  expiresAt: string;
}

export interface AssistantHistoryEntry {
  message: string;
  reply: string;
  blocked: boolean;
  edits: Array<{ path: string; summary: string }>;
  at: string;
}

export type ChatTarget = 'assistant' | 'facilitator';
