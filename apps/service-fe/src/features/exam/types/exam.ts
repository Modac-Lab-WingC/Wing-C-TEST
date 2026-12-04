export type ExamKind = 'frontend' | 'backend' | 'data' | 'other';

export type ExamAvailability = 'ready' | 'preparing' | 'warming';

export interface ExamSummary {
  id: string;
  title: string;
  kind: ExamKind;
  timeLimitMin: number | null;
  stageTwoTimeLimitMin: number | null;
  availability: ExamAvailability;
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
  remaining: number | null;
  limit: number | null;
}

export interface StageTwo {
  startedAt: string;
  timeLimitMin: number;
  scenario: string;
  deliverables: string[];
  materials: StageMaterials;
}

export interface ExamWorkspace {
  kind: ExamKind;
  preview: boolean;
  terminalCommands: string[];
  editableRoots: string[];
}

export interface RevealedUnit {
  id: string;
  markdown: string;
  revealedAt: string;
}

export interface DiscoverableSection {
  section: string;
  total: number;
  revealed: RevealedUnit[];
}

export interface HintBudget {
  limit: number;
  used: number;
  remaining: number;
  available: number;
}

export interface ProblemView {
  intro: string;
  visibleSections: Array<{ title: string; markdown: string }>;
  discoverable: DiscoverableSection[];
}

export interface ExamSession {
  id: string;
  examId: string;
  title: string;
  problem: ProblemView;
  stage: 'stage1' | 'stage2';
  startedAt: string;
  timeLimitMin: number;
  materials: StageMaterials;
  questions: Array<{ question: string; answer: string; hint: boolean }>;
  hints: HintBudget;
  stageTwo: StageTwo | null;
  submissions: number;
  stageTwoTimeLimitMin: number;
  lastCheck: { kind: 'test' | 'submit'; finishedAt: string; report: PublicCheckReport } | null;
  finishedAt: string | null;
  stageOneGrading: boolean;
  stageTwoSkipped: boolean;
  submittedStages: Array<'stage1' | 'stage2'>;
  workspace: ExamWorkspace;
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
  unitId: string | null;
  revealed: boolean;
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
}

export interface TerminalResult {
  command: string;
  exitCode: number;
  output: string;
  durationMs: number;
  serverStarted: boolean;
}

export interface PreviewServer {
  baseUrl: string;
  defaultPath: string;
  expiresAt: string;
  api: boolean;
}

export type PreviewMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface PreviewRequest {
  method: PreviewMethod;
  path: string;
  body: string | null;
}

export interface PreviewResponse {
  status: number;
  contentType: string | null;
  body: string;
  durationMs: number;
}

export interface AssistantHistoryEntry {
  message: string;
  reply: string;
  blocked: boolean;
  edits: Array<{ path: string; summary: string }>;
  at: string;
}

export type AssistantTab = 'coding' | 'problem';
