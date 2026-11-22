import { Badge } from '@wing/ui/components/badge';

import { PseudonymText } from '@/features/interview/components/interview-parts';
import type { AnswerValidation } from '@/features/interview/types/interview';
import { Placeholder } from '@/shared/ui/page-section';

type CheckStatus = AnswerValidation['claims'][number]['status'];

const STATUS_LABEL: Readonly<Record<CheckStatus, string>> = {
  pass: '통과',
  fail: '실패',
  needs_information: '정보 부족',
};

const STATUS_VARIANT: Readonly<Record<CheckStatus, 'secondary' | 'destructive' | 'outline'>> = {
  pass: 'secondary',
  fail: 'destructive',
  needs_information: 'outline',
};

const TOPIC_LABEL: Readonly<Record<AnswerValidation['checks'][number]['topic'], string>> = {
  grounding: '근거',
  causality: '인과',
  correct_solution: '올바른 해법',
  alternatives: '다른 해법',
  trap_discrimination: '함정 판별',
  verification: '확인 방법',
};

export function AnswerValidationPanel({ validation }: { validation: AnswerValidation | null }) {
  if (validation === null) {
    return <Placeholder>아직 검증 결과가 없습니다.</Placeholder>;
  }
  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className="flex items-center gap-2">
        <span className="font-medium">기준 답안 검증</span>
        <Badge variant={validation.passed ? 'secondary' : 'destructive'}>
          {validation.passed ? '통과' : '통과 못 함'}
        </Badge>
      </div>
      {(validation.issues ?? []).length > 0 && (
        <ul className="list-disc pl-5 text-destructive">
          {(validation.issues ?? []).map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      )}
      <ul className="flex flex-wrap gap-1.5">
        {validation.checks.map((check) => (
          <li key={check.topic} title={check.reason}>
            <Badge variant={STATUS_VARIANT[check.status]}>
              {TOPIC_LABEL[check.topic]} · {STATUS_LABEL[check.status]}
            </Badge>
          </li>
        ))}
      </ul>
      <ul className="flex flex-col gap-1.5">
        {validation.claims.map((claim, index) => (
          <li key={String(index)} className="flex flex-col gap-0.5 rounded-lg border px-3 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={STATUS_VARIANT[claim.status]}>{STATUS_LABEL[claim.status]}</Badge>
              {claim.is_trap && <Badge variant="outline">함정 쪽</Badge>}
            </div>
            <PseudonymText text={claim.text} />
            {claim.reason !== '' && <span className="text-xs text-muted-foreground">{claim.reason}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
