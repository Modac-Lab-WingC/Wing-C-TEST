import { Card, CardContent, CardHeader, CardTitle } from '@wing/ui/components/card';
import { Button } from '@wing/ui/components/button';
import type { ReactNode } from 'react';

import { PostingRegister } from '@/features/spec/components/posting-register';
import { PostingSearch } from '@/features/spec/components/posting-search';
import { ResumeInput } from '@/features/spec/components/resume-input';
import { RunCareerField } from '@/features/spec/components/run-career-field';
import { RunTaskField } from '@/features/spec/components/run-task-field';
import { type PostingMode, useNewRun } from '@/features/spec/hooks/use-new-run';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { FormMessage } from '@/shared/ui/form-parts';

const STEP_MARKS = ['①', '②', '③'];

const POSTING_CHOICES = [
  { value: 'register', label: '새 공고 등록' },
  { value: 'search', label: '기존 공고 찾기' },
] as const;

function Step({ no, title, children }: { no: number; title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <span className="mr-1.5 text-muted-foreground">{STEP_MARKS[no - 1] ?? String(no)}</span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">{children}</CardContent>
    </Card>
  );
}

export function NewRunForm() {
  const run = useNewRun();
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        run.submit();
      }}
    >
      <Step no={1} title="공고">
        <ChoiceButtons<PostingMode>
          label="공고 고르는 방식"
          choices={POSTING_CHOICES}
          value={run.mode}
          onChange={run.setMode}
        />
        {run.mode === 'register' ? (
          <PostingRegister register={run.register} />
        ) : (
          <PostingSearch
            picked={run.picked}
            onPick={run.pick}
            onCareerSaved={run.updatePickedCareer}
            onCompanySaved={run.updatePickedCompany}
          />
        )}
        {run.career.needed && <RunCareerField career={run.career} />}
        {run.task.needed && run.postingId !== null && <RunTaskField choice={run.task} postingId={run.postingId} />}
      </Step>
      <Step no={2} title="이력서">
        <ResumeInput resume={run.resume} onChange={run.setResume} />
      </Step>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={run.submitting}>
          {run.submitting ? '보내는 중…' : '명세 생성 시작'}
        </Button>
        <span className="text-xs text-muted-foreground">처음 보는 공고면 공통 과제를 만드느라 3~5분 걸립니다.</span>
      </div>
      <FormMessage message={run.message} />
    </form>
  );
}
