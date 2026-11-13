import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wing/ui/components/card';
import { cn } from '@wing/ui/lib/utils';
import { MessageCircleQuestion, Sparkles } from 'lucide-react';

import type { DiscoverableSection, RevealedUnit } from '@/features/exam/types/exam';
import { MarkdownView } from '@/shared/ui/markdown-view';

const EXAMPLE_QUESTIONS: readonly string[] = [
  'API 경로와 응답 형식을 알려 주세요.',
  '화면을 처음 열면 무엇을 어떤 순서로 보여 줘야 하나요?',
  '버튼을 눌렀을 때 어떻게 동작해야 하나요?',
];

interface DiscoveredProblemProps {
  sections: DiscoverableSection[];
  freshIds: ReadonlySet<string>;
  closed: boolean;
  onAskExample: (question: string) => void;
}

function ProgressChips({ sections }: { sections: DiscoverableSection[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {sections.map((section) => {
        const done = section.total > 0 && section.revealed.length === section.total;
        return (
          <Badge key={section.section} variant={done ? 'default' : 'outline'}>
            {section.section} {section.revealed.length}/{section.total}
          </Badge>
        );
      })}
    </div>
  );
}

function HintCard({ closed, onAskExample }: { closed: boolean; onAskExample: (question: string) => void }) {
  return (
    <Card size="sm" className="bg-muted/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5 text-sm">
          <MessageCircleQuestion className="size-4 text-primary" />
          문제 정의를 물어보며 찾아가세요
        </CardTitle>
        <CardDescription className="text-xs leading-relaxed">
          요구 사항·수용 기준·API 계약은 오른쪽 &apos;윙크 문제정의 에이전트&apos;에게 물어보면 여기에 하나씩
          채워집니다.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1.5">
        <p className="text-[11px] text-muted-foreground">예시 질문 (누르면 입력창에 채워집니다)</p>
        {EXAMPLE_QUESTIONS.map((question) => (
          <Button
            key={question}
            variant="outline"
            size="sm"
            disabled={closed}
            className="h-auto justify-start py-1.5 text-left text-xs whitespace-normal"
            onClick={() => {
              onAskExample(question);
            }}
          >
            {question}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}

function RevealedItem({ unit, fresh }: { unit: RevealedUnit; fresh: boolean }) {
  return (
    <li
      className={cn(
        'rounded-md border px-3 py-2 transition-colors duration-1000',
        fresh && 'border-primary bg-primary/10',
      )}
    >
      {fresh && (
        <Badge className="mb-1">
          <Sparkles data-icon="inline-start" />
          새로 알아냄
        </Badge>
      )}
      <MarkdownView source={unit.markdown} />
    </li>
  );
}

function SectionItems({ section, freshIds }: { section: DiscoverableSection; freshIds: ReadonlySet<string> }) {
  if (section.revealed.length === 0) {
    return null;
  }
  return (
    <section className="space-y-1.5">
      <h3 className="text-xs font-semibold text-muted-foreground">{section.section}</h3>
      <ul className="space-y-1.5">
        {section.revealed.map((unit) => (
          <RevealedItem key={unit.id} unit={unit} fresh={freshIds.has(unit.id)} />
        ))}
      </ul>
    </section>
  );
}

export function DiscoveredProblem({ sections, freshIds, closed, onAskExample }: DiscoveredProblemProps) {
  if (sections.length === 0) {
    return null;
  }
  const revealedCount = sections.reduce((sum, section) => sum + section.revealed.length, 0);
  const totalCount = sections.reduce((sum, section) => sum + section.total, 0);
  return (
    <div className="space-y-3 border-t pt-4">
      <div className="space-y-1.5">
        <h2 className="text-base font-semibold">알아낸 문제 정의</h2>
        <ProgressChips sections={sections} />
      </div>
      {revealedCount === 0 ? (
        <HintCard closed={closed} onAskExample={onAskExample} />
      ) : (
        sections.map((section) => <SectionItems key={section.section} section={section} freshIds={freshIds} />)
      )}
      {revealedCount > 0 && revealedCount < totalCount && (
        <p className="text-xs text-muted-foreground">
          아직 모르는 내용은 &apos;윙크 문제정의 에이전트&apos;에게 더 물어보세요.
        </p>
      )}
    </div>
  );
}
