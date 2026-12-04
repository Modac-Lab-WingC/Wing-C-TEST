import { PseudonymText } from '@/features/interview/components/interview-parts';
import type { IncidentSourcePreview } from '@/features/interview/types/interview';
import { Disclosure } from '@/shared/ui/disclosure';

const ANSWER_FIELDS = [
  { key: 'naive_fix', label: '처음 대응' },
  { key: 'why_naive_fails', label: '처음 대응이 실패한 이유' },
  { key: 'root_cause', label: '원인' },
  { key: 'key_insight', label: '핵심 통찰' },
] as const satisfies ReadonlyArray<{ key: keyof IncidentSourcePreview; label: string }>;

const WEB_URL = /^https?:\/\//;

function SourceLine({ preview }: { preview: IncidentSourcePreview }) {
  const linked = WEB_URL.test(preview.url);
  if (preview.org.trim() === '' && !linked) {
    return null;
  }
  const label = [preview.org, preview.published].filter((part) => part.trim() !== '').join(' · ');
  return (
    <p className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
      <span>출처: {label}</span>
      {linked && (
        <a href={preview.url} target="_blank" rel="noreferrer" className="underline">
          원문 보기{preview.source_lang === 'en' ? ' (영어)' : ''}
        </a>
      )}
    </p>
  );
}

function PreviewField({ label, text }: { label: string; text: string }) {
  if (text.trim() === '') {
    return null;
  }
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <PseudonymText text={text} className="text-sm" />
    </div>
  );
}

export function SourcePreview({ preview }: { preview: IncidentSourcePreview }) {
  return (
    <Disclosure summary="내용 보기" summaryClassName="w-fit text-xs text-muted-foreground">
      <div className="mt-2 flex flex-col gap-2 rounded-md bg-muted/40 p-3">
        <SourceLine preview={preview} />
        <PreviewField label="증상" text={preview.symptom} />
        <Disclosure
          summary="원인·핵심 보기 — 채점 기준이라 지원자에게 보이지 않습니다"
          summaryClassName="w-fit text-xs text-muted-foreground"
        >
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            {ANSWER_FIELDS.map((field) => (
              <PreviewField key={field.key} label={field.label} text={preview[field.key]} />
            ))}
          </div>
        </Disclosure>
      </div>
    </Disclosure>
  );
}
