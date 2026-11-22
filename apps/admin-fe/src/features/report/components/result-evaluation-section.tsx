import { Badge } from '@wing/ui/components/badge';

import { ReportSection } from '@/features/report/components/report-section';
import type { ResultEvaluation, ResultHiddenCase, ResultPublicCase } from '@/features/report/types/report';
import { Notice } from '@/shared/ui/notice';
import { Placeholder } from '@/shared/ui/page-section';

const SETUP_LABEL: Record<string, string> = {
  grading: '채점 중입니다. 잠시 뒤 새로고침해 주세요.',
  grade_failed: '채점에 실패했습니다. 아래 결과는 믿을 수 없습니다.',
};

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

const OUTCOME_LABEL: Record<string, { text: string; variant: BadgeVariant }> = {
  passed: { text: '통과', variant: 'secondary' },
  failed: { text: '실패', variant: 'destructive' },
  error: { text: '실행 오류', variant: 'outline' },
};

function outcomeOf(outcome: string) {
  return OUTCOME_LABEL[outcome] ?? { text: outcome, variant: 'outline' as const };
}

function RateCard({
  title,
  passed,
  total,
  rate,
}: {
  title: string;
  passed: number;
  total: number;
  rate: number | null;
}) {
  return (
    <div className="flex flex-1 flex-col gap-1 rounded-lg border p-3">
      <span className="text-xs text-muted-foreground">{title}</span>
      <span className="text-xl font-semibold tabular-nums">
        {passed} / {total}
        <span className="ml-2 text-sm font-normal text-muted-foreground">
          {rate === null ? '' : `${String(rate)}%`}
        </span>
      </span>
    </div>
  );
}

function CaseRow({
  id,
  title,
  outcome,
  detail,
}: {
  id: string;
  title: string;
  outcome: string;
  detail: string | null;
}) {
  const label = outcomeOf(outcome);
  return (
    <li className="grid grid-cols-[3rem_4.5rem_minmax(0,1fr)] gap-2 py-2 text-sm">
      <span className="text-muted-foreground tabular-nums">{id}</span>
      <span>
        <Badge variant={label.variant}>{label.text}</Badge>
      </span>
      <div className="flex flex-col gap-0.5">
        <span>{title}</span>
        {detail !== null && <span className="text-xs break-words text-muted-foreground">{detail}</span>}
      </div>
    </li>
  );
}

function hiddenDetail(item: ResultHiddenCase): string | null {
  if (item.fellIntoTrap) {
    return `함정 ${item.trapId ?? ''}에 그대로 빠짐 (${item.reason ?? '사유 없음'})`;
  }
  if (item.passed && !item.countedAsPassed) {
    return `통과했지만 같은 함정(${item.trapId ?? ''})의 다른 케이스가 실패해 점수에서는 실패로 셉니다.`;
  }
  return item.passed ? item.expect : (item.reason ?? item.message);
}

function publicDetail(item: ResultPublicCase): string | null {
  return item.passed ? null : (item.message ?? item.acceptanceText);
}

export function ResultEvaluationSection({ result }: { result: ResultEvaluation | null }) {
  if (result === null) {
    return (
      <ReportSection title="결과 평가" source="테스트 케이스 · 최종 제출">
        <Placeholder>아직 제출이 없습니다.</Placeholder>
      </ReportSection>
    );
  }
  const notice = SETUP_LABEL[result.setup] ?? (result.setup === 'ok' ? null : `채점 환경 준비 실패 (${result.setup})`);
  const hasError = [...result.publicCases, ...result.hiddenCases].some((item) => item.outcome === 'error');
  return (
    <ReportSection
      title="결과 평가"
      source={result.isFinal ? '테스트 케이스 · 최종 제출' : '테스트 케이스 · 마지막 제출'}
    >
      {notice !== null && <p className="mb-2 text-sm text-destructive">{notice}</p>}
      <div className="mb-3 grid gap-3 sm:grid-cols-3">
        <div className="flex flex-1 flex-col gap-1 rounded-lg border border-primary bg-primary/5 p-3">
          <span className="text-xs text-muted-foreground">결과 점수 (전체 케이스 통과율)</span>
          <span className="text-2xl font-semibold tabular-nums">
            {result.score === null ? '–' : `${String(result.score)} / 100`}
          </span>
        </div>
        <RateCard
          title="공개 케이스"
          passed={result.publicPassed}
          total={result.publicTotal}
          rate={result.publicRate}
        />
        <RateCard
          title="히든 케이스"
          passed={result.hiddenPassed}
          total={result.hiddenTotal}
          rate={result.hiddenRate}
        />
      </div>
      {hasError && (
        <Notice tone="info" title="실행 오류가 있습니다">
          지원자 코드가 틀렸다기보다 테스트가 제대로 돌지 못한 경우일 수 있습니다.
        </Notice>
      )}
      <h3 className="mt-2 text-sm font-medium">공개 케이스</h3>
      <ul className="divide-y">
        {result.publicCases.map((item) => (
          <CaseRow key={item.id} id={item.id} title={item.title} outcome={item.outcome} detail={publicDetail(item)} />
        ))}
      </ul>
      <h3 className="mt-3 text-sm font-medium">히든 케이스 (평가자 전용)</h3>
      <p className="text-xs text-muted-foreground">
        같은 함정을 확인하는 케이스는 하나라도 실패하면 모두 실패로 셉니다.
      </p>
      <ul className="divide-y">
        {result.hiddenCases.map((item) => (
          <CaseRow
            key={item.id}
            id={item.id}
            title={item.title ?? item.scenario ?? item.id}
            outcome={item.outcome}
            detail={hiddenDetail(item)}
          />
        ))}
      </ul>
    </ReportSection>
  );
}
