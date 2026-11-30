import { Badge } from '@wing/ui/components/badge';

import { DraftField } from '@/features/interview/components/draft-field';
import { PseudonymText } from '@/features/interview/components/interview-parts';
import type { PublicIncident } from '@/features/interview/types/interview';
import {
  ACCEPTED_FIXES_KEY,
  caseKey,
  INCIDENT_TEXT_FIELDS,
  type IncidentValues,
} from '@/features/interview/utils/incident-edit';
import { ContentCheckList } from '@/shared/ui/content-check-list';
import { withoutCheckHead } from '@/shared/utils/content-checks';

const INCIDENT_CHECKS_NOTE =
  '공개 사례가 지키는 칸 규칙으로 코드가 점검한 결과입니다. 표시만 하고 확인을 막지 않습니다. 칸을 고치면 [다시 검증] 뒤에 고친 내용으로 다시 점검합니다(수십 초).';

interface FieldsProps {
  incident: PublicIncident;
  values: IncidentValues;
  disabled: boolean;
  onChange: (key: string, value: string) => void;
}

export function IncidentReviewFields({ values, disabled, onChange }: Omit<FieldsProps, 'incident'>) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {INCIDENT_TEXT_FIELDS.map((field) => (
        <DraftField
          key={field.key}
          label={field.label}
          value={values[field.key] ?? ''}
          disabled={disabled}
          onChange={(value) => {
            onChange(field.key, value);
          }}
        />
      ))}
      <DraftField
        label="인정할 조치 (한 줄에 하나)"
        value={values[ACCEPTED_FIXES_KEY] ?? ''}
        disabled={disabled}
        rows={4}
        onChange={(value) => {
          onChange(ACCEPTED_FIXES_KEY, value);
        }}
      />
    </div>
  );
}

export function IncidentNotes({ notes }: { notes: string }) {
  if (notes.trim() === '') {
    return null;
  }
  return (
    <div className="flex flex-col gap-1 rounded-lg border p-3">
      <h4 className="text-sm font-medium">비고</h4>
      <PseudonymText text={notes} className="text-sm text-muted-foreground" />
    </div>
  );
}

export function IncidentChecks({ checks = [] }: { checks?: readonly string[] }) {
  return (
    <ContentCheckList
      title="사례 칸 점검"
      items={checks.map(withoutCheckHead)}
      note={INCIDENT_CHECKS_NOTE}
      defaultOpen
      renderText={(text) => <PseudonymText text={text} />}
    />
  );
}

export function KnownCaseAnswers({ incident, values, disabled, onChange }: FieldsProps) {
  const cases = incident.known_incident_cases ?? [];
  if (cases.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-destructive/40 p-3">
      <div className="flex items-center gap-2">
        <h4 className="text-sm font-medium">확인된 사례와 기준 답안</h4>
        <Badge variant="destructive">지원자에게 보이지 않는 채점 기준</Badge>
      </div>
      {cases.map((known) => (
        <div key={known.case_id} className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-mono text-xs text-muted-foreground">{known.case_id}</span>
            {known.is_trap && <Badge variant="outline">처음 대응 (함정)</Badge>}
          </div>
          <PseudonymText text={known.interview_text} className="text-sm" />
          <DraftField
            label="기준 답안"
            value={values[caseKey(known.case_id)] ?? ''}
            disabled={disabled}
            onChange={(value) => {
              onChange(caseKey(known.case_id), value);
            }}
          />
        </div>
      ))}
    </div>
  );
}
