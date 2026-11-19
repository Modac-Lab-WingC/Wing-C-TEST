import { useState } from 'react';

import { confirmPosting, type SuggestInput, suggestPosting } from '@/features/spec/api/postings';
import { UPLOAD_MAX_BYTES } from '@/features/spec/constants/spec-labels';
import type { ConfirmRequest, ConfirmResponse, SuggestResponse } from '@/features/spec/types/spec';
import { rememberPostingLabel } from '@/features/spec/utils/posting-labels';
import type { CareerLevel, CareerLevelInfo } from '@/shared/types/career-level';
import type { FormMessageValue } from '@/shared/ui/form-parts';
import { messageOf } from '@/shared/utils/error-message';
import { CONFIRMER_NAME_KEY, loadRememberedName, rememberName } from '@/shared/utils/remembered-name';

const FALLBACK_ERROR = '요청이 실패했습니다.';

export interface PostingDraft {
  company: string;
  title: string;
  bodyKind: 'text' | 'file';
  text: string;
  file: File | null;
}

export interface PostingChoice {
  sub: string;
  industry: string;
  confirmer: string;
  career: CareerLevel | null;
}

const UNSET_CAREER: CareerLevelInfo = { career_level: null, career_level_source: null };

function confirmedCareerOf(career: CareerLevel | null): CareerLevelInfo {
  return career === null ? UNSET_CAREER : { career_level: career, career_level_source: 'confirmed' };
}

const EMPTY_DRAFT: PostingDraft = { company: '', title: '', bodyKind: 'text', text: '', file: null };

function suggestBody(draft: PostingDraft): SuggestInput['body'] | string {
  if (draft.bodyKind === 'file') {
    if (draft.file === null) {
      return '공고 파일을 고르세요.';
    }
    return draft.file.size > UPLOAD_MAX_BYTES ? '파일이 10MB 를 넘습니다.' : { kind: 'file', file: draft.file };
  }
  return draft.text.trim() === '' ? '공고 원문을 붙여 넣으세요.' : { kind: 'text', text: draft.text };
}

function choiceProblem(suggestion: SuggestResponse | null, choice: PostingChoice): string | null {
  if (suggestion === null || choice.sub === '') {
    return '먼저 직군을 추천받으세요.';
  }
  if (choice.industry === '') {
    return '업종을 고르세요.';
  }
  return choice.confirmer.trim() === '' ? '확인자 이름을 적으세요.' : null;
}

function confirmRequestOf(suggestion: SuggestResponse, choice: PostingChoice): ConfirmRequest {
  return {
    suggestion_id: suggestion.suggestion_id,
    sub: choice.sub,
    industry_id: choice.industry,
    confirmed_by: choice.confirmer.trim(),
    career_level: choice.career,
  };
}

function draftLabel(draft: PostingDraft): string {
  return [draft.company.trim(), draft.title.trim()].filter(Boolean).join(' · ');
}

function initialChoice(): PostingChoice {
  return { sub: '', industry: '', confirmer: loadRememberedName(CONFIRMER_NAME_KEY), career: null };
}

export function usePostingRegister(lockedCompany?: string) {
  const [draft, setDraft] = useState<PostingDraft>(() => ({ ...EMPTY_DRAFT, company: lockedCompany ?? '' }));
  const [suggestion, setSuggestion] = useState<SuggestResponse | null>(null);
  const [choice, setChoice] = useState<PostingChoice>(initialChoice);
  const [confirmed, setConfirmed] = useState<ConfirmResponse | null>(null);
  const [confirmedCareer, setConfirmedCareer] = useState<CareerLevelInfo>(UNSET_CAREER);
  const [busy, setBusy] = useState<'suggest' | 'confirm' | null>(null);
  const [message, setMessage] = useState<FormMessageValue | null>(null);

  const fail = (reason: unknown) => {
    setMessage({ kind: 'error', text: messageOf(reason, FALLBACK_ERROR) });
  };

  const changeDraft = (patch: Partial<PostingDraft>) => {
    setDraft((previous) => ({ ...previous, ...patch, company: lockedCompany ?? patch.company ?? previous.company }));
    setSuggestion(null);
    setConfirmed(null);
    setMessage(null);
  };

  const suggest = () => {
    const body = suggestBody(draft);
    if (typeof body === 'string') {
      setMessage({ kind: 'error', text: body });
      return;
    }
    setBusy('suggest');
    setMessage({ kind: 'ok', text: '문장을 나누고 직군을 추천하는 중입니다. LLM 을 쓰면 30초 안팎 걸립니다.' });
    suggestPosting({ company: draft.company, title: draft.title, body })
      .then((result) => {
        setSuggestion(result);
        setChoice((previous) => ({
          ...previous,
          sub: result.sub_candidates[0]?.id ?? '',
          industry: result.industry_candidates[0]?.id ?? '',
          career: result.career_level_candidate ?? null,
        }));
        setMessage(null);
      }, fail)
      .finally(() => {
        setBusy(null);
      });
  };

  const confirm = () => {
    const problem = choiceProblem(suggestion, choice);
    if (suggestion === null || problem !== null) {
      setMessage({ kind: 'error', text: problem ?? '' });
      return;
    }
    rememberName(CONFIRMER_NAME_KEY, choice.confirmer.trim());
    setBusy('confirm');
    confirmPosting(confirmRequestOf(suggestion, choice))
      .then((result) => {
        setConfirmed(result);
        setConfirmedCareer(confirmedCareerOf(choice.career));
        rememberPostingLabel(result.posting_id, draftLabel(draft));
        setMessage(null);
      }, fail)
      .finally(() => {
        setBusy(null);
      });
  };

  return {
    lockedCompany,
    draftLabel: draftLabel(draft),
    draft,
    changeDraft,
    suggestion,
    choice,
    changeChoice: (patch: Partial<PostingChoice>) => {
      setChoice((previous) => ({ ...previous, ...patch }));
    },
    confirmed,
    confirmedCareer,
    busy,
    message,
    suggest,
    confirm,
  };
}

export type PostingRegister = ReturnType<typeof usePostingRegister>;
