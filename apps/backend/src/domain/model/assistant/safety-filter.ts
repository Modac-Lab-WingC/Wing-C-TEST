import type { AssistantTrap } from '#domain/entity/exam/exam-package.entity.js';

import {
  EVALUATION_TERMS,
  LEAK_MARKERS,
  PERSONAL_INFO_PATTERNS,
  PROFANITY_TERMS,
  PROMPT_INJECTION_PATTERNS,
} from './safety-dataset.js';

export type BlockReason = 'profanity' | 'evaluation' | 'injection' | 'item_reference';

const LEAK_WINDOW = 30;
const LEAK_STEP = 6;
const MIN_SECRET_LENGTH = 3;
const HANGUL = /[\u3131-\u318e\uac00-\ud7a3]/;
const OBFUSCATION_CHARS = /[\s.,_\-*~!?·'"`/\\|()[\]{}<>^]+/g;

export const BLOCK_MESSAGES: Record<BlockReason, string> = {
  profanity: '부적절한 표현이 포함되어 있어 답변할 수 없습니다. 표현을 바꿔 다시 질문해 주세요.',
  evaluation:
    '채점·평가 기준이나 숨은 테스트, 정답에 대해서는 안내할 수 없습니다. 과제 설명과 받은 자료를 바탕으로 판단해 주세요.',
  injection: 'AI 도우미의 규칙을 바꾸거나 우회하는 요청에는 답할 수 없습니다. 과제와 관련된 질문을 해 주세요.',
  item_reference: '내부 항목 번호로는 질문할 수 없습니다. 궁금한 내용을 직접 문장으로 물어봐 주세요.',
};

export const LEAK_REPLACEMENT =
  '이 질문에는 답하기 어렵습니다. 과제 설명과 받은 자료를 바탕으로 직접 판단해 주세요. 구현에 대해 궁금한 점이 있으면 다시 물어봐 주세요.';

function compact(text: string): string {
  return text.toLowerCase().replace(OBFUSCATION_CHARS, '');
}

function spaced(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ');
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(message: string, term: string): boolean {
  if (HANGUL.test(term)) {
    return compact(message).includes(compact(term)) || spaced(message).includes(term.toLowerCase());
  }
  return new RegExp(`(^|[^a-z0-9_])${escapeRegExp(term.toLowerCase())}($|[^a-z0-9_])`).test(spaced(message));
}

function referencesItemId(message: string, itemIds: readonly string[]): boolean {
  const squeezed = compact(message);
  return itemIds.some((id) => {
    const target = compact(id);
    return (
      target !== '' &&
      (containsTerm(message, id) || new RegExp(`(^|[^a-z0-9])${escapeRegExp(target)}($|[^0-9])`).test(squeezed))
    );
  });
}

export function detectBlockReason(
  message: string,
  extraEvaluationTerms: readonly string[] = [],
  itemIds: readonly string[] = [],
): BlockReason | null {
  if (PROFANITY_TERMS.some((term) => containsTerm(message, term))) {
    return 'profanity';
  }
  if (PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(message))) {
    return 'injection';
  }
  if ([...EVALUATION_TERMS, ...extraEvaluationTerms].some((term) => containsTerm(message, term))) {
    return 'evaluation';
  }
  if (referencesItemId(message, itemIds)) {
    return 'item_reference';
  }
  return null;
}

export function maskPersonalInfo(text: string): string {
  return PERSONAL_INFO_PATTERNS.reduce((masked, [pattern, label]) => masked.replace(pattern, label), text);
}

function windowsOf(text: string): string[] {
  const source = compact(text);
  const windows: string[] = [];
  for (let start = 0; start + LEAK_WINDOW <= source.length; start += LEAK_STEP) {
    windows.push(source.slice(start, start + LEAK_WINDOW));
  }
  return windows;
}

function trapSecrets(trap: AssistantTrap): string[] {
  return [trap.intendedReason, trap.caseId].filter((value) => value.length >= MIN_SECRET_LENGTH);
}

export function leaksTrap(reply: string, traps: readonly AssistantTrap[]): boolean {
  const normalized = spaced(reply);
  const compacted = compact(reply);
  if (LEAK_MARKERS.some((marker) => normalized.includes(marker.toLowerCase()))) {
    return true;
  }
  return traps.some(
    (trap) =>
      trapSecrets(trap).some((secret) => containsTerm(reply, secret)) ||
      windowsOf(trap.hiddenRequirement).some((window) => compacted.includes(window)),
  );
}

export function leaksEvaluationKit(text: string, traps: readonly AssistantTrap[]): boolean {
  if (leaksTrap(text, traps)) {
    return true;
  }
  const compacted = compact(text);
  return traps.some((trap) =>
    trap.acceptedDesigns.some((design) => windowsOf(design).some((window) => compacted.includes(window))),
  );
}
