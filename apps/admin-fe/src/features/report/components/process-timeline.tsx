import { Tabs, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { useState } from 'react';

import { ReportSection } from '@/features/report/components/report-section';
import { TIMELINE_KIND_LABEL } from '@/features/report/constants/report-labels';
import type { TimelineEvent } from '@/features/report/types/report';
import { formatClock, timelineAnchorId } from '@/features/report/utils/report-format';

type DetailView = 'summary' | 'full';

interface ProcessTimelineProps {
  timeline: TimelineEvent[];
}

export function ProcessTimeline({ timeline }: ProcessTimelineProps) {
  const [view, setView] = useState<DetailView>('summary');
  return (
    <ReportSection title="④ 과정 타임라인" source="지원자 기록">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <p className="text-xs text-muted-foreground">위의 근거 태그를 누르면 이 목록의 해당 장면으로 이동합니다.</p>
        <Tabs
          value={view}
          onValueChange={(next) => {
            setView(next === 'full' ? 'full' : 'summary');
          }}
        >
          <TabsList>
            <TabsTrigger value="summary">요약</TabsTrigger>
            <TabsTrigger value="full">전문</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <ol className="flex flex-col">
        {timeline.map((event) => (
          <li
            key={event.eventId}
            id={timelineAnchorId(event.eventId)}
            className="grid scroll-mt-4 grid-cols-[3.5rem_6.5rem_minmax(0,1fr)] gap-3 rounded-md px-2 py-2 text-sm target:bg-muted"
          >
            <span className="text-muted-foreground tabular-nums">{formatClock(event.t)}</span>
            <span className="text-muted-foreground">{TIMELINE_KIND_LABEL[event.kind]}</span>
            <div>
              <p>{view === 'summary' ? (event.summary ?? event.title) : event.title}</p>
              {view === 'full' && event.detail && (
                <p className="text-xs break-words whitespace-pre-wrap text-muted-foreground">{event.detail}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </ReportSection>
  );
}
