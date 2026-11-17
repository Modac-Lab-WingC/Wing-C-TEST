import type { ProcessScoringRecord } from '#domain/entity/scoring/process-scoring.entity.js';
import { criterionLabel, processTotal } from '#domain/model/scoring/process-total.js';
import type { ScoringResult } from '#domain/model/scoring/scoring-result.js';
import type {
  AiCommunicationResponse,
  AiScoringResponse,
  InterviewQuestionResponse,
  ProcessTotalResponse,
  RubricScoreResponse,
  SummaryScoreResponse,
} from '#presentation/dto/report/report-score-response.dto.js';

export interface ProcessScoringResponse {
  processScores: RubricScoreResponse[];
  processTotal: ProcessTotalResponse | null;
  aiCommunication: AiCommunicationResponse | null;
  aiScoring: AiScoringResponse | null;
  interviewQuestions: InterviewQuestionResponse[];
}

function resultOf(scoring: ProcessScoringRecord | null): ScoringResult | null {
  return scoring?.status === 'scored' ? scoring.result : null;
}

function toAiScoring(scoring: ProcessScoringRecord): AiScoringResponse {
  return {
    version: scoring.version,
    status: scoring.status,
    model: scoring.model,
    promptVersion: scoring.promptVersion,
    scoredAt: scoring.createdAt.toISOString(),
  };
}

export function toProcessScoringResponse(scoring: ProcessScoringRecord | null): ProcessScoringResponse {
  const result = resultOf(scoring);
  return {
    processScores: (result?.processScores ?? []).map((score) => ({
      criterionId: score.criterionId,
      label: criterionLabel(score.criterionId),
      aiScore: score.aiScore,
      reason: score.reason,
      evidenceIds: [...score.evidenceIds],
    })),
    processTotal: result === null ? null : processTotal(result.processScores),
    aiCommunication:
      result === null ? null : { ...result.aiCommunication, evidenceIds: [...result.aiCommunication.evidenceIds] },
    aiScoring: scoring === null ? null : toAiScoring(scoring),
    interviewQuestions: (result?.interviewQuestions ?? []).map((item) => ({
      question: item.question,
      evidenceIds: [...item.evidenceIds],
    })),
  };
}

export function toProcessSummaryScores(scoring: ProcessScoringRecord | null): SummaryScoreResponse[] {
  return (resultOf(scoring)?.processScores ?? []).map((score) => ({
    criterionId: score.criterionId,
    label: criterionLabel(score.criterionId),
    score: score.aiScore,
  }));
}

export function toProcessTotalScore(scoring: ProcessScoringRecord | null): number | null {
  const result = resultOf(scoring);
  return result === null ? null : processTotal(result.processScores).score;
}

export function eventSummariesOf(scoring: ProcessScoringRecord | null): ReadonlyMap<string, string> {
  return new Map((resultOf(scoring)?.eventSummaries ?? []).map((item) => [item.eventId, item.summary]));
}
