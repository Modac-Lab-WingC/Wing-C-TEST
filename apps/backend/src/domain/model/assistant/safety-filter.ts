export type BlockReason = 'profanity' | 'evaluation';

const PROFANITY_TERMS = ['씨발', '시발', 'ㅅㅂ', '병신', 'ㅂㅅ', '좆', '개새끼', 'fuck', 'shit', 'bitch'];

const EVALUATION_TERMS = [
  '숨은 테스트',
  '숨겨진 테스트',
  '히든 테스트',
  'hidden test',
  '채점 기준',
  '평가 기준',
  '채점 코드',
  '정답 코드',
  '모범 답안',
  'grader',
  'eval_kit',
];

const PERSONAL_INFO_PATTERNS: ReadonlyArray<[RegExp, string]> = [
  [/\b\d{6}-?[1-4]\d{6}\b/g, '[주민등록번호]'],
  [/\b01[016789]-?\d{3,4}-?\d{4}\b/g, '[전화번호]'],
  [/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[카드번호]'],
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[이메일]'],
];

export const BLOCK_MESSAGES: Record<BlockReason, string> = {
  profanity: '부적절한 표현이 포함되어 있어 답변할 수 없습니다. 표현을 바꿔 다시 질문해 주세요.',
  evaluation:
    '채점·평가 기준이나 숨은 테스트, 정답에 대해서는 안내할 수 없습니다. 과제 설명과 받은 자료를 바탕으로 판단해 주세요.',
};

export function detectBlockReason(message: string, extraEvaluationTerms: readonly string[] = []): BlockReason | null {
  const normalized = message.toLowerCase().replace(/\s+/g, ' ');
  if (PROFANITY_TERMS.some((term) => normalized.includes(term))) {
    return 'profanity';
  }
  if ([...EVALUATION_TERMS, ...extraEvaluationTerms].some((term) => normalized.includes(term.toLowerCase()))) {
    return 'evaluation';
  }
  return null;
}

export function maskPersonalInfo(text: string): string {
  return PERSONAL_INFO_PATTERNS.reduce((masked, [pattern, label]) => masked.replace(pattern, label), text);
}
