import { Button } from '@wing/ui/components/button';
import { Textarea } from '@wing/ui/components/textarea';
import { cn } from '@wing/ui/lib/utils';
import { useState } from 'react';

import { DOCUMENT_ACCEPT } from '@/features/spec/constants/spec-labels';
import type { ResumeDraft } from '@/features/spec/hooks/use-new-run';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';

const BYTES_PER_KB = 1024;
const RESUME_CHOICES = [
  { value: 'file', label: '파일' },
  { value: 'text', label: '텍스트' },
] as const;

function FileDrop({ file, onFile }: { file: File | null; onFile: (file: File | null) => void }) {
  const [over, setOver] = useState(false);
  const [inputKey, setInputKey] = useState(0);
  return (
    <div className="flex flex-col gap-2">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => {
          setOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          onFile(event.dataTransfer.files[0] ?? null);
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed p-6 text-sm text-muted-foreground',
          over && 'border-primary bg-muted/50',
        )}
      >
        이력서 파일을 끌어다 놓거나 눌러서 고르세요 (pdf · docx · hwpx · txt, 10MB 까지)
        <input
          key={inputKey}
          type="file"
          accept={DOCUMENT_ACCEPT}
          className="sr-only"
          onChange={(event) => {
            onFile(event.target.files?.[0] ?? null);
            setInputKey((value) => value + 1);
          }}
        />
      </label>
      {file !== null && (
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{file.name}</span>
          <span className="text-muted-foreground">{Math.max(1, Math.round(file.size / BYTES_PER_KB))}KB</span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              onFile(null);
            }}
          >
            지우기
          </Button>
        </div>
      )}
    </div>
  );
}

export function ResumeInput({ resume, onChange }: { resume: ResumeDraft; onChange: (resume: ResumeDraft) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <ChoiceButtons<ResumeDraft['kind']>
        label="이력서"
        choices={RESUME_CHOICES}
        value={resume.kind}
        onChange={(kind) => {
          onChange({ ...resume, kind });
        }}
      />
      {resume.kind === 'file' ? (
        <FileDrop
          file={resume.file}
          onFile={(file) => {
            onChange({ ...resume, file });
          }}
        />
      ) : (
        <Textarea
          rows={8}
          placeholder="이력서 본문을 붙여 넣으세요."
          value={resume.text}
          onChange={(event) => {
            onChange({ ...resume, text: event.target.value });
          }}
        />
      )}
      <p className="text-xs text-muted-foreground">
        이력서는 브라우저에서 Task API 로 바로 갑니다. 가명화는 Task API 안에서 한 뒤 LLM 을 부릅니다.
      </p>
    </div>
  );
}
