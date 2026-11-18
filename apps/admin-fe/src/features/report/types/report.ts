export type ReportStatus = 'in_progress' | 'submitted' | 'scored' | 'confirmed';

export type ExamStage = 'stage1' | 'stage2';

export type TimelineKind =
  | 'session_start'
  | 'material_request'
  | 'facilitator_question'
  | 'candidate_message'
  | 'assistant_reply'
  | 'assistant_blocked'
  | 'assistant_code_edit'
  | 'stage_start'
  | 'submit'
  | 'reflection_answer';

export interface TimelineEvent {
  eventId: string;
  t: number;
  stage: ExamStage;
  kind: TimelineKind;
  title: string;
  summary?: string;
  detail?: string;
}

export interface JobInfo {
  postingId: string;
  company: string;
  title: string;
}

export interface TaskInfo {
  examId: string;
  title: string;
  stageOneMinutes: number;
  stageTwoMinutes: number;
  assistantModel: string;
}

export interface SubmissionResult {
  eventId: string | null;
  t: number;
  stage: ExamStage;
  isFinal: boolean;
  publicPassed: number;
  publicTotal: number;
  hiddenPassed: number;
  hiddenTotal: number;
}

export interface RubricScore {
  criterionId: string;
  label: string;
  weight?: number;
  aiScore: number | null;
  reason: string;
  evidenceIds: string[];
}

export interface ConfirmationMeta {
  version: number;
  scoringVersion: number;
  confirmedAt: string;
}

export interface ConfirmedScore {
  criterionId: string;
  score: number | null;
  editReason: string;
}

export interface AiScoringMeta {
  version: number;
  status: 'scored' | 'failed';
  model: string;
  promptVersion: string;
  scoredAt: string;
}

export interface FollowUp {
  position: number;
  label: string;
  question: string;
  answer: string | null;
  evidenceIds: string[];
}

export interface InterviewQuestion {
  question: string;
  evidenceIds: string[];
}

export interface ProcessTotal {
  score: number | null;
  heldCount: number;
}

export interface AiCommunication {
  pass: boolean | null;
  reason: string;
  evidenceIds: string[];
}

export interface ResultPublicCase {
  id: string;
  title: string;
  acceptanceText: string | null;
  passed: boolean;
  outcome: string;
  message: string | null;
}

export interface ResultHiddenCase {
  id: string;
  title: string | null;
  scenario: string | null;
  expect: string | null;
  passed: boolean;
  outcome: string;
  reason: string | null;
  trapId: string | null;
  fellIntoTrap: boolean;
  countedAsPassed: boolean;
  message: string | null;
}

export interface ResultEvaluation {
  stage: string;
  isFinal: boolean;
  submittedAt: string;
  setup: string;
  publicPassed: number;
  publicTotal: number;
  publicRate: number | null;
  hiddenPassed: number;
  hiddenTotal: number;
  hiddenRate: number | null;
  score: number | null;
  publicCases: ResultPublicCase[];
  hiddenCases: ResultHiddenCase[];
}

export interface CandidateReport {
  sessionId: string;
  displayId: string;
  candidateId: string;
  status: ReportStatus;
  job: JobInfo;
  task: TaskInfo;
  submissions: SubmissionResult[];
  resultScores: RubricScore[];
  processScores: RubricScore[];
  processTotal: ProcessTotal | null;
  aiCommunication: AiCommunication | null;
  aiScoring: AiScoringMeta | null;
  confirmedScores: ConfirmedScore[] | null;
  confirmedTotal: ProcessTotal | null;
  confirmation: ConfirmationMeta | null;
  followUps: FollowUp[];
  interviewQuestions: InterviewQuestion[];
  timeline: TimelineEvent[];
  resultEvaluation: ResultEvaluation | null;
}

export interface SummaryScore {
  criterionId: string;
  label: string;
  score: number | null;
}

export interface CandidateSummary {
  sessionId: string;
  displayId: string;
  candidateId: string;
  status: ReportStatus;
  jobTitle: string;
  taskTitle: string;
  resultScores: SummaryScore[];
  processScores: SummaryScore[];
  processTotal: number | null;
  resultTotal: number | null;
}
