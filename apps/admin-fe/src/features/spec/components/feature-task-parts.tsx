import { Badge } from '@wing/ui/components/badge';

import { BlockHead, IdList, Note, TaskArtifactList } from '@/features/spec/components/task-parts';
import type { HiddenAcceptance, TaskClarification, TaskItem } from '@/features/spec/types/spec';

export interface FeatureContext {
  analysis: boolean;
  marks: Record<string, string[]>;
  openers: Record<string, string[]>;
  said: Set<string>;
}

export function FlagMark({ id, context }: { id: string; context: FeatureContext }) {
  const items = context.marks[id];
  return items ? (
    <Badge variant="destructive" title={items.join('\n')} className="ml-1">
      검토 표시
    </Badge>
  ) : null;
}

function OpenedBy({ id, context }: { id: string; context: FeatureContext }) {
  const facts = context.openers[id];
  return facts ? (
    <Badge variant="outline" className="ml-1">
      물으면 {facts.join('·')}
    </Badge>
  ) : null;
}

function RequirementRoutes({ id, context }: { id: string; context: FeatureContext }) {
  const said = context.said.has(id);
  const hidden = !said && context.openers[id] === undefined;
  return (
    <>
      {said && (
        <Badge variant="secondary" className="ml-1">
          요청 글이 말함
        </Badge>
      )}
      <OpenedBy id={id} context={context} />
      {hidden && (
        <Badge variant="destructive" className="ml-1">
          드러나는 길 없음
        </Badge>
      )}
      <FlagMark id={id} context={context} />
    </>
  );
}

export function RequirementsBlock({ task, context }: { task: TaskItem; context: FeatureContext }) {
  const requirements = task.requirements ?? [];
  if (requirements.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1.5">
      {context.analysis ? (
        <BlockHead title="공식 요구" note="지원자 README 에 없음 — 요청 글이 말하거나 사실을 물어 연다" />
      ) : (
        <BlockHead title="공개 요구" />
      )}
      <IdList
        items={requirements.map((requirement) => ({
          id: requirement.req_id,
          content: (
            <>
              {requirement.text}
              {context.analysis && <RequirementRoutes id={requirement.req_id} context={context} />}
            </>
          ),
        }))}
      />
    </div>
  );
}

export function PublicAcceptanceBlock({ task, context }: { task: TaskItem; context: FeatureContext }) {
  const acceptance = task.acceptance_public ?? [];
  if (acceptance.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1.5">
      <BlockHead
        title={context.analysis ? '공개 수용 기준 (공개 테스트)' : '공개 수용 기준'}
        note={context.analysis ? '지원자 README 에 없음' : undefined}
      />
      <IdList
        items={acceptance.map((item) => ({
          id: item.ac_id,
          content: (
            <>
              {item.text}
              {(item.req_ids ?? []).length > 0 && (
                <span className="ml-1 font-mono text-xs text-muted-foreground">→ {item.req_ids?.join(', ')}</span>
              )}
              <OpenedBy id={item.ac_id} context={context} />
            </>
          ),
        }))}
      />
    </div>
  );
}

export function FactsBlock({ task, context }: { task: TaskItem; context: FeatureContext }) {
  if (!context.analysis) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1.5">
      <BlockHead
        title="사실 — 지원자가 진행자에게 물으면 공개 (열림 조건에 맞으면 구체 답, 주제만 맞으면 모호한 답)"
        note="드러내는 요구(→)는 승인자에게만, 나머지는 진행자에게도 보임"
      />
      <IdList
        items={(task.facts ?? []).map((fact) => ({
          id: fact.fact_id,
          content: (
            <>
              <b className="font-semibold">{fact.topic}</b>
              <span className="ml-1 font-mono text-xs text-muted-foreground">→ {fact.covers.join(', ')}</span>
              <FlagMark id={fact.fact_id} context={context} />
              <Note>열림 조건: {fact.ask_when}</Note>
              <Note>구체 답: {fact.answer}</Note>
              <Note>모호한 답: {fact.answer_hint ?? '없음'}</Note>
            </>
          ),
        }))}
      />
    </div>
  );
}

function faultText(item: HiddenAcceptance): string | null {
  const faults = item.faults ?? [];
  if (faults.length === 0) {
    return null;
  }
  const parts = faults.map((fault) => {
    const result = fault.status ? `${String(fault.status)} 응답` : '연결 실패';
    return `${fault.operation} — ${fault.item} 처음 ${String(fault.times)}번 → ${result}`;
  });
  return `실패 지정: ${parts.join(' · ')}`;
}

function HiddenRequirements({ task }: { task: TaskItem }) {
  const hidden = task.acceptance_hidden ?? [];
  const designs = task.accepted_designs ?? [];
  return (
    <div className="flex flex-col gap-1.5">
      <BlockHead title="숨은 요구" note="승인자에게만 보임" />
      <IdList
        items={(task.traps ?? []).map((trap) => ({
          id: trap.trap_id,
          content: (
            <>
              {trap.description}
              <Note>{trap.why_ai_fails}</Note>
            </>
          ),
        }))}
      />
      {hidden.length > 0 && <BlockHead title="숨김 수용 기준 (채점)" />}
      <IdList
        items={hidden.map((item) => ({
          id: item.ac_id,
          content: (
            <>
              <span className="mr-1 font-mono text-xs">{item.trap_id}</span>
              {item.text}
              {faultText(item) && <Note>{faultText(item)}</Note>}
            </>
          ),
        }))}
      />
      {designs.length > 0 && <BlockHead title="허용 설계" />}
      <IdList
        items={designs.map((design) => ({
          id: design.design_id,
          content: (
            <>
              {design.summary}{' '}
              <span className="font-mono text-xs text-muted-foreground">{design.trap_ids.join(', ')}</span>
              <Note>{design.conditions}</Note>
            </>
          ),
        }))}
      />
    </div>
  );
}

export function StageOneMaterialsBlock({ task }: { task: TaskItem }) {
  const artifacts = task.artifacts ?? [];
  if (artifacts.length === 0 && (task.traps ?? []).length === 0) {
    return null;
  }
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <BlockHead title="자료 (1단계)" note="역할·본문은 승인자에게만 보임" />
        <TaskArtifactList artifacts={artifacts} />
      </div>
      <HiddenRequirements task={task} />
    </div>
  );
}

function clarificationAnswer(item: TaskClarification): string {
  if (item.ask_when) {
    return `열림 조건: ${item.ask_when} → ${item.answer}`;
  }
  const terms = item.match_terms ?? [];
  return terms.length > 0
    ? `짚은 질문(${terms.join(', ')}) → ${item.answer}`
    : `구체 답 조건 없음 — 늘 모호한 답 (구체 답: ${item.answer})`;
}

export function ClarificationsBlock({ task, context }: { task: TaskItem; context: FeatureContext }) {
  const clarifications = task.clarifications ?? [];
  if (clarifications.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-1.5">
      <BlockHead
        title="추가 요구 — 지원자가 물으면 공개 (짚은 질문엔 구체 답, 아니면 모호한 답)"
        note={`주제·${context.analysis ? '열림 조건' : '매칭 낱말'}·단서는 승인자·진행자에게만 보임`}
      />
      <IdList
        items={clarifications.map((item) => ({
          id: item.clarification_id,
          content: (
            <>
              <b className="font-semibold">{item.topic}</b>
              {(item.reveals ?? []).length > 0 && (
                <span className="ml-1 font-mono text-xs text-muted-foreground">단서: {item.reveals?.join(', ')}</span>
              )}
              <FlagMark id={item.clarification_id} context={context} />
              {item.answer_hint ? (
                <>
                  <Note>일반 질문 → {item.answer_hint}</Note>
                  <Note>{clarificationAnswer(item)}</Note>
                </>
              ) : (
                <span> — {item.answer}</span>
              )}
            </>
          ),
        }))}
      />
    </div>
  );
}
