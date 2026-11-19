import {
  LIST_FIELDS,
  LIST_ITEM_MAX,
  NAME_MAX,
  TEXT_FIELDS,
  TEXT_MAX,
  TITLE_MAX,
} from '@/features/incident/constants/incident-fields';
import type {
  IncidentContent,
  IncidentCreateRequest,
  IncidentListField,
  IncidentTextField,
} from '@/features/incident/types/incident';
import { splitLines } from '@/features/incident/utils/incident-format';

export interface IncidentDraft {
  sub: string;
  title: string;
  submittedBy: string;
  texts: Record<IncidentTextField, string>;
  lists: Record<IncidentListField, string>;
}

export function emptyDraft(submittedBy: string): IncidentDraft {
  return {
    sub: '',
    title: '',
    submittedBy,
    texts: Object.fromEntries(TEXT_FIELDS.map((field) => [field.key, ''])) as Record<IncidentTextField, string>,
    lists: Object.fromEntries(LIST_FIELDS.map((field) => [field.key, ''])) as Record<IncidentListField, string>,
  };
}

function headProblem(draft: IncidentDraft): string | null {
  if (draft.sub === '') {
    return '직군을 고르세요.';
  }
  if (draft.title.trim() === '' || draft.title.trim().length > TITLE_MAX) {
    return `제목을 1~${String(TITLE_MAX)}자로 적으세요.`;
  }
  if (draft.submittedBy.trim() === '' || draft.submittedBy.trim().length > NAME_MAX) {
    return `작성자를 1~${String(NAME_MAX)}자로 적으세요.`;
  }
  return null;
}

function textProblem(draft: IncidentDraft): string | null {
  const field = TEXT_FIELDS.find((spec) => {
    const value = draft.texts[spec.key].trim();
    return value === '' || value.length > TEXT_MAX;
  });
  return field === undefined ? null : `${field.label} 칸을 1~${String(TEXT_MAX)}자로 적으세요.`;
}

function listProblem(draft: IncidentDraft): string | null {
  for (const field of LIST_FIELDS) {
    const items = splitLines(draft.lists[field.key]);
    if (items.length > field.maxItems) {
      return `${field.label} 은(는) ${String(field.maxItems)}개까지 적을 수 있습니다.`;
    }
    if (items.some((item) => item.length > LIST_ITEM_MAX)) {
      return `${field.label} 의 한 줄은 ${String(LIST_ITEM_MAX)}자 이하로 적으세요.`;
    }
  }
  return null;
}

export function draftProblem(draft: IncidentDraft): string | null {
  return headProblem(draft) ?? textProblem(draft) ?? listProblem(draft);
}

function trimmedTexts(draft: IncidentDraft): Record<IncidentTextField, string> {
  return Object.fromEntries(TEXT_FIELDS.map((field) => [field.key, draft.texts[field.key].trim()])) as Record<
    IncidentTextField,
    string
  >;
}

function splitLists(draft: IncidentDraft): Record<IncidentListField, string[]> {
  return Object.fromEntries(LIST_FIELDS.map((field) => [field.key, splitLines(draft.lists[field.key])])) as Record<
    IncidentListField,
    string[]
  >;
}

export function toCreateRequest(draft: IncidentDraft, company: string): IncidentCreateRequest {
  return {
    company,
    sub: draft.sub,
    title: draft.title.trim(),
    submitted_by: draft.submittedBy.trim(),
    ...trimmedTexts(draft),
    ...splitLists(draft),
  };
}

export function toPreviewContent(draft: IncidentDraft): IncidentContent {
  return { incident_id: '(등록 전)', sub: draft.sub, ...trimmedTexts(draft), ...splitLists(draft) };
}

export function blockedFieldsOf(message: string): string[] {
  const keys = [...TEXT_FIELDS, ...LIST_FIELDS].map((field) => field.key);
  return keys.filter((key) => message.includes(key));
}
