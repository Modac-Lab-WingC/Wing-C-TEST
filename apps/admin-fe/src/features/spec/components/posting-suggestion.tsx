import { Alert, AlertDescription, AlertTitle } from '@wing/ui/components/alert';
import { TriangleAlert } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@wing/ui/components/radio-group';
import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Input } from '@wing/ui/components/input';

import { PostingDetailToggle } from '@/features/spec/components/posting-detail';
import { POSTING_SECTION_LABEL, POSTING_SECTIONS } from '@/features/spec/constants/spec-labels';
import type { PostingRegister } from '@/features/spec/hooks/use-posting-register';
import type { PostingSection, SuggestResponse } from '@/features/spec/types/spec';
import { CareerLevelBadge } from '@/shared/ui/career-level-badge';
import { CareerLevelChoice } from '@/shared/ui/career-level-choice';
import { LabeledField, NativeSelect } from '@/shared/ui/form-parts';
import { Disclosure } from '@/shared/ui/disclosure';
import { Notice } from '@/shared/ui/notice';

const SUB_CANDIDATE_LIMIT = 5;
const SCORE_DIGITS = 2;

function sectionCount(suggestion: SuggestResponse, section: PostingSection): number {
  return suggestion.lines.filter((line) => line.section === section).length;
}

function SegmentedLines({ suggestion }: { suggestion: SuggestResponse }) {
  return (
    <Disclosure
      className="flex flex-col gap-2 text-sm"
      summary={
        <>
          나눈 문장 · {suggestion.lines.length}개 · {suggestion.segment_method}
          {suggestion.llm_used && ' · LLM 사용'}
        </>
      }
    >
      <div className="mt-2 flex flex-wrap gap-1">
        {POSTING_SECTIONS.map((section) => (
          <Badge key={section} variant="outline">
            {POSTING_SECTION_LABEL[section]} {sectionCount(suggestion, section)}
          </Badge>
        ))}
      </div>
      <ul className="mt-2 flex flex-col gap-1">
        {suggestion.lines.map((line, index) => (
          <li key={String(index)} className="flex gap-2">
            <span className="w-16 shrink-0 text-xs text-muted-foreground">{POSTING_SECTION_LABEL[line.section]}</span>
            <span>{line.text}</span>
          </li>
        ))}
      </ul>
    </Disclosure>
  );
}

function PostingIdList({ ids }: { ids: string[] }) {
  return (
    <ul className="flex flex-col gap-1">
      {ids.map((id) => (
        <li key={id}>
          <PostingDetailToggle
            postingId={id}
            summary={
              <>
                <span className="font-mono">{id}</span> 내용 보기
              </>
            }
          />
        </li>
      ))}
    </ul>
  );
}

function DuplicateNotice({ register, suggestion }: { register: PostingRegister; suggestion: SuggestResponse }) {
  const existing = suggestion.existing_posting_ids ?? [];
  const similar = suggestion.similar_posting_ids ?? [];
  if (existing.length === 0 && similar.length === 0 && !register.duplicate) {
    return null;
  }
  return (
    <Alert>
      <TriangleAlert />
      <AlertTitle>같은 공고가 이미 있을 수 있습니다</AlertTitle>
      <AlertDescription className="flex flex-col gap-1.5">
        {existing.length > 0 && (
          <div className="flex flex-col gap-1">
            <span>같은 회사·같은 원문으로 이미 확정한 공고가 있습니다. 그 공고를 고르면 됩니다.</span>
            <PostingIdList ids={existing} />
          </div>
        )}
        {similar.length > 0 && (
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground">
              같은 제목인데 원문이 다른 공고입니다. 고쳐 올린 같은 공고인지 확인하세요.
            </span>
            <PostingIdList ids={similar} />
          </div>
        )}
        {register.duplicate && (
          <div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={register.busy !== null}
              onClick={register.confirmAnyway}
            >
              그래도 따로 등록 (같은 공고로 다른 문제를 만들 때)
            </Button>
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
}

function SubCandidates({ register, suggestion }: { register: PostingRegister; suggestion: SuggestResponse }) {
  const candidates = suggestion.sub_candidates.slice(0, SUB_CANDIDATE_LIMIT);
  if (candidates.length === 0) {
    return (
      <Notice tone="risk" title="직군 후보가 없습니다">
        공고 원문을 확인하세요.
      </Notice>
    );
  }
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="text-xs text-muted-foreground">직군</legend>
      <RadioGroup
        value={register.choice.sub}
        onValueChange={(sub) => {
          register.changeChoice({ sub });
        }}
        className="gap-1"
      >
        {candidates.map((candidate) => (
          <label
            key={candidate.id}
            title={(candidate.reasons ?? []).join(' · ')}
            className="flex items-center gap-2 text-sm"
          >
            <RadioGroupItem value={candidate.id} />
            {candidate.label}
            <span className="font-mono text-xs text-muted-foreground">{candidate.id}</span>
            <span className="ml-auto text-muted-foreground tabular-nums">{candidate.score.toFixed(SCORE_DIGITS)}</span>
          </label>
        ))}
      </RadioGroup>
    </fieldset>
  );
}

export function PostingSuggestion({
  register,
  suggestion,
}: {
  register: PostingRegister;
  suggestion: SuggestResponse;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border p-3">
      <DuplicateNotice register={register} suggestion={suggestion} />
      <SegmentedLines suggestion={suggestion} />
      <SubCandidates register={register} suggestion={suggestion} />
      <LabeledField label="업종">
        <NativeSelect
          value={register.choice.industry}
          onChange={(event) => {
            register.changeChoice({ industry: event.target.value });
          }}
        >
          {suggestion.industry_candidates.map((candidate) => (
            <option key={candidate.id} value={candidate.id}>
              {candidate.label} ({candidate.id}) · {candidate.score.toFixed(SCORE_DIGITS)}
            </option>
          ))}
        </NativeSelect>
      </LabeledField>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">
          신입·경력{' '}
          {suggestion.career_level_candidate
            ? `— 공고 문구로 ${suggestion.career_level_candidate}(으)로 추정했습니다`
            : '— 공고 문구에서 찾지 못했습니다. 고르지 않으면 실행을 만들 때 고릅니다'}
        </span>
        <CareerLevelChoice
          value={register.choice.career}
          onChange={(career) => {
            register.changeChoice({ career });
          }}
        />
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <LabeledField label="확인자" className="max-w-xs">
          <Input
            value={register.choice.confirmer}
            maxLength={200}
            onChange={(event) => {
              register.changeChoice({ confirmer: event.target.value });
            }}
          />
        </LabeledField>
        <Button type="button" disabled={register.busy !== null} onClick={register.confirm}>
          {register.busy === 'confirm' ? '확정하는 중…' : '공고 확정'}
        </Button>
      </div>
      {register.confirmed !== null && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/40 p-2 text-sm">
          <span className="font-mono">{register.confirmed.posting_id}</span>
          <CareerLevelBadge info={register.confirmedCareer} />
          <span>
            임시 공고 · 역량 {register.confirmed.competencies}개 · 매칭 안 된 문장 {register.confirmed.unmatched_lines}
            개
          </span>
        </div>
      )}
    </div>
  );
}
