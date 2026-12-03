import { Button } from '@wing/ui/components/button';
import { Textarea } from '@wing/ui/components/textarea';
import { useState } from 'react';

import { reviseInterview } from '@/features/interview/api/interviews';
import { REVISION_NOTE_MAX } from '@/features/interview/constants/revision';
import type { InterviewController } from '@/features/interview/hooks/use-interview';
import type { RevisionRequest } from '@/features/interview/types/interview';
import { LabeledField, NativeSelect } from '@/shared/ui/form-parts';
import { Disclosure } from '@/shared/ui/disclosure';

type ReviseTarget = RevisionRequest['target'];
export type BackTarget = Exclude<ReviseTarget, 'questions'>;

const TARGET_LABEL: Readonly<Record<BackTarget, string>> = {
  common: '과제를 버리고 ⑦ 역량부터 다시 만들기',
  success: '⑤ 성공 기준으로 돌아가기',
  trap: '④ 처음 대응으로 돌아가기',
  incident: '⑥ 사례·답안 확인으로 돌아가 사례 고치기',
  project: '③ 프로젝트 설명을 다시 넣고 사례 대화부터',
};

const INTERVIEW_ONLY: ReadonlySet<BackTarget> = new Set(['success', 'trap']);

const DEFAULT_SUMMARY = '과제 고치기 · 앞 단계로 돌아가기';

interface RevisePanelProps {
  controller: InterviewController;
  only?: readonly BackTarget[];
  summary?: string;
}

export function RevisePanel({ controller, only, summary = DEFAULT_SUMMARY }: RevisePanelProps) {
  const { interview } = controller;
  const picked = interview.incident_source !== 'known_problem';
  const targets = (only ?? (Object.keys(TARGET_LABEL) as BackTarget[])).filter(
    (key) => !picked || !INTERVIEW_ONLY.has(key),
  );
  const [target, setTarget] = useState<BackTarget>(() => targets[0] ?? 'common');
  const [note, setNote] = useState('');
  const [text, setText] = useState('');
  const disabled = controller.busy !== null || controller.readOnly;
  const ready = note.trim() !== '' && (target !== 'project' || text.trim() !== '');
  const submit = () => {
    if (!window.confirm(`${TARGET_LABEL[target]} — 확인·과제가 비워집니다. 계속할까요?`)) {
      return;
    }
    void controller.run('고치는 중', (revision) =>
      reviseInterview(interview.interview_id, {
        target,
        revision,
        note: note.trim(),
        text: target === 'project' ? text.trim() : null,
      }),
    );
  };
  return (
    <Disclosure className="rounded-lg border p-3" summaryClassName="text-sm font-medium" summary={summary}>
      <div className="mt-3 flex flex-col gap-3">
        <LabeledField label="어떻게">
          <NativeSelect
            value={target}
            disabled={disabled}
            onChange={(event) => {
              setTarget(event.target.value as BackTarget);
            }}
          >
            {targets.map((key) => (
              <option key={key} value={key}>
                {TARGET_LABEL[key]}
              </option>
            ))}
          </NativeSelect>
        </LabeledField>
        <LabeledField label="수정 요청 (필수 — 다음 생성에 반영됩니다)">
          <Textarea
            rows={3}
            maxLength={REVISION_NOTE_MAX}
            disabled={disabled}
            value={note}
            className="text-foreground"
            onChange={(event) => {
              setNote(event.target.value);
            }}
          />
        </LabeledField>
        {target === 'project' && (
          <LabeledField label="새 프로젝트 설명">
            <Textarea
              rows={6}
              disabled={disabled}
              value={text}
              className="text-foreground"
              onChange={(event) => {
                setText(event.target.value);
              }}
            />
          </LabeledField>
        )}
        <div>
          <Button type="button" variant="outline" disabled={disabled || !ready} onClick={submit}>
            보내기
          </Button>
        </div>
      </div>
    </Disclosure>
  );
}
