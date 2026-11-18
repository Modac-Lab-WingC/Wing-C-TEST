export interface SummaryScoreResponse {
  criterionId: string;
  label: string;
  score: number | null;
}

export interface RubricScoreResponse {
  criterionId: string;
  label: string;
  weight: number;
  aiScore: number | null;
  reason: string;
  evidenceIds: string[];
}

export interface ConfirmedScoreResponse {
  criterionId: string;
  score: number | null;
  editReason: string;
}

export interface AiScoringResponse {
  version: number;
  status: 'scored' | 'failed';
  model: string;
  promptVersion: string;
  scoredAt: string;
}

export interface FollowUpResponse {
  position: number;
  label: string;
  question: string;
  answer: string | null;
  evidenceIds: string[];
}

export interface InterviewQuestionResponse {
  question: string;
  evidenceIds: string[];
}

export interface ConfirmationResponse {
  version: number;
  scoringVersion: number;
  confirmedAt: string;
}

export interface ProcessTotalResponse {
  score: number | null;
  heldCount: number;
}

export interface AiCommunicationResponse {
  pass: boolean | null;
  reason: string;
  evidenceIds: string[];
}
