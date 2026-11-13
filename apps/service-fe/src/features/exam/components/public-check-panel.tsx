import { Badge } from '@wing/ui/components/badge';
import { CheckCircle2, LoaderCircle, XCircle } from 'lucide-react';

import type { CheckResult } from '@/features/exam/hooks/use-exam-actions';
import type { ProblemView, PublicCheck } from '@/features/exam/types/exam';

interface PublicCheckPanelProps {
  result: CheckResult | null;
  running: string | null;
  finished: boolean;
  problem: ProblemView;
}

const BULLET_PREFIX = /^\s*([-*+]|\d+[.)])\s+/;

function revealedCriteria(problem: ProblemView): Map<string, string> {
  const units = problem.discoverable.flatMap((section) => section.revealed);
  return new Map(units.map((unit) => [unit.id, unit.markdown.replace(BULLET_PREFIX, '')]));
}

function criterionText(check: PublicCheck, criteria: Map<string, string>): string {
  if (check.revealed || check.unitId === null) {
    return check.criterion;
  }
  return criteria.get(check.unitId) ?? check.criterion;
}

function CheckRow({ check, criterion }: { check: PublicCheck; criterion: string }) {
  return (
    <li className="space-y-1 border-b px-3 py-2.5 text-sm">
      <div className="flex items-start gap-2">
        {check.passed ? (
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
        ) : (
          <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-medium">{criterion}</p>
          {check.title !== '' && <p className="text-xs text-muted-foreground">{check.title}</p>}
          {!check.revealed && criterion === check.criterion && (
            <p className="text-xs text-muted-foreground">
              기준 내용은 &apos;윙크 문제정의 에이전트&apos;에게 공개 수용 기준을 물어보면 보입니다.
            </p>
          )}
        </div>
        <span className="shrink-0 font-mono text-xs text-muted-foreground">{check.durationMs} ms</span>
      </div>
      {check.message !== null && (
        <pre className="ml-6 overflow-x-auto rounded bg-muted p-2 text-xs whitespace-pre-wrap text-destructive">
          {check.message}
        </pre>
      )}
    </li>
  );
}

function Summary({ result }: { result: CheckResult }) {
  const { report } = result;
  const passed = report.checks.filter((check) => check.passed).length;
  return (
    <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2 text-xs">
      <Badge variant={passed === report.checks.length && report.setup === 'ok' ? 'default' : 'destructive'}>
        공개 수용 기준 {passed}/{report.checks.length}
      </Badge>
      <span className="text-muted-foreground">{result.kind === 'submit' ? '제출 채점' : '테스트 실행'}</span>
      {report.setup !== 'ok' && <span className="text-destructive">실행 환경 오류: {report.setup}</span>}
      {result.kind === 'submit' && (
        <span className="text-muted-foreground">
          추가 채점 케이스 {report.hiddenTotal}개는 결과를 공개하지 않습니다.
        </span>
      )}
      <span className="ml-auto font-mono text-muted-foreground">
        {new Date(result.finishedAt).toLocaleTimeString()} · {report.seconds}초
      </span>
    </div>
  );
}

export function PublicCheckPanel({ result, running, finished, problem }: PublicCheckPanelProps) {
  if (finished) {
    return (
      <p className="flex items-center gap-2 p-3 text-xs text-muted-foreground">
        <CheckCircle2 className="size-4 text-primary" />
        최종 제출을 마쳤습니다. 수고하셨습니다.
      </p>
    );
  }
  if (running !== null && result === null) {
    return (
      <p className="flex items-center gap-2 p-3 text-xs text-muted-foreground">
        <LoaderCircle className="size-4 animate-spin" />
        {running} (화면을 실제로 띄워 검사해서 20초 안팎 걸립니다)
      </p>
    );
  }
  if (result === null) {
    return (
      <p className="p-3 text-xs text-muted-foreground">
        헤더의 &apos;테스트 실행&apos;을 누르면 과제의 공개 수용 기준을 화면에서 검사해 기준별 통과 여부와 시간(ms)을
        보여 줍니다.
      </p>
    );
  }
  const criteria = revealedCriteria(problem);
  return (
    <div className="h-full overflow-y-auto">
      {running !== null && (
        <p className="flex items-center gap-2 border-b px-3 py-1.5 text-xs text-muted-foreground">
          <LoaderCircle className="size-3.5 animate-spin" />
          {running}
        </p>
      )}
      <Summary result={result} />
      <ul>
        {result.report.checks.map((check) => (
          <CheckRow key={check.id} check={check} criterion={criterionText(check, criteria)} />
        ))}
      </ul>
    </div>
  );
}
