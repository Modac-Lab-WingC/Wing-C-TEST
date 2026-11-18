import { Eyebrow, Placeholder } from '@/features/build/components/build-section';
import type { ClarificationAnswer, FactAnswer, MaterialSet } from '@/features/build/types/build';

interface AnswerItemProps {
  id: string;
  topic: string;
  condition: string;
  answer: string;
  hint: string | null | undefined;
}

function Field({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <span className="text-muted-foreground">{label}: </span>
      {children}
    </div>
  );
}

function AnswerItem({ id, topic, condition, answer, hint }: AnswerItemProps) {
  return (
    <li className="rounded-lg border p-3 text-sm">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="font-mono text-xs text-muted-foreground">{id}</span>
        <b className="font-semibold">{topic}</b>
      </div>
      <div className="mt-1 flex flex-col gap-0.5">
        <div>{condition}</div>
        <Field label="구체 답">{answer}</Field>
        {hint && <Field label="모호한 질문엔">{hint}</Field>}
      </div>
    </li>
  );
}

function clarificationCondition(item: ClarificationAnswer): string {
  if (item.ask_when) {
    return `열림 조건: ${item.ask_when}`;
  }
  return `이 낱말이 있으면 구체 답: ${item.match_terms.join(', ') || '–'}`;
}

export function ClarificationList({ items }: { items: ClarificationAnswer[] }) {
  if (items.length === 0) {
    return <Placeholder>없음</Placeholder>;
  }
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => (
        <AnswerItem
          key={item.id}
          id={item.id}
          topic={item.topic}
          condition={clarificationCondition(item)}
          answer={item.answer}
          hint={item.answer_hint}
        />
      ))}
    </ul>
  );
}

export function FactList({ facts }: { facts: FactAnswer[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {facts.map((fact) => (
        <AnswerItem
          key={fact.id}
          id={fact.id}
          topic={fact.topic}
          condition={`열림 조건: ${fact.ask_when}`}
          answer={fact.answer}
          hint={fact.answer_hint}
        />
      ))}
    </ul>
  );
}

export function MaterialList({ materials }: { materials: MaterialSet }) {
  return (
    <>
      <Eyebrow>요청하면 주는 자료</Eyebrow>
      {materials.items.length === 0 ? (
        <Placeholder>없음</Placeholder>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">요청 상한 {materials.max_requests ?? '없음'}</p>
          <ul className="flex flex-col gap-2">
            {materials.items.map((material) => (
              <li key={material.id} className="rounded-lg border p-3 text-sm">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-xs text-muted-foreground">{material.id}</span>
                  <b className="font-semibold">{material.title}</b>
                </div>
                <p className="mt-1 whitespace-pre-wrap">{material.content}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
