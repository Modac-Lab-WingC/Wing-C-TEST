import { Badge } from '@wing/ui/components/badge';

import { ChatStep } from '@/features/interview/components/chat-step';
import { IncidentSourcesPanel } from '@/features/interview/components/incident-sources-panel';
import { ProjectDialog } from '@/features/interview/components/project-dialog';
import { MISSING_LABEL } from '@/features/interview/constants/interview-stages';
import type { InterviewController } from '@/features/interview/hooks/use-interview';

const INCIDENT_STEP = 3;

export function IncidentStep({ controller }: { controller: InterviewController }) {
  const { interview } = controller;
  const missing = interview.incident_missing ?? [];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">아직 빠진 내용</span>
        {missing.length === 0 ? (
          <span className="text-muted-foreground">없음</span>
        ) : (
          missing.map((field) => (
            <Badge key={field} variant="outline">
              {MISSING_LABEL[field] ?? field}
            </Badge>
          ))
        )}
        <span className="ml-auto">
          <ProjectDialog controller={controller} />
        </span>
      </div>
      <ChatStep controller={controller} step={INCIDENT_STEP} messages={interview.incident_messages ?? []} stream />
      <IncidentSourcesPanel controller={controller} />
    </div>
  );
}
