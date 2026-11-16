const BROAD_REQUEST_PATTERN =
  /전체|전부|몽땅|통째|싹\s*다|하나\s*더|더\s*알려|(다|모두|모든\s*걸|모든\s*것)\s*(알려|보여|말해|줘|주세요|주실)|readme|리드미|원문|everything|\ball\b/i;

const SECTION_TERMS: ReadonlySet<string> = new Set([
  'api',
  '계약',
  '요구',
  '요구사항',
  '사항',
  '수용',
  '기준',
  '공개',
  '화면',
  '문제',
  '과제',
  '정의',
  '조건',
  '내용',
  '정보',
  '스펙',
  '명세',
  '설명',
]);

export function isSectionTerm(term: string): boolean {
  return SECTION_TERMS.has(term);
}

const ITEM_NUMBER_PATTERN = /(^|[^a-z0-9])(r|req|ac|acc|pt|hc)-?\d+(?![0-9])/i;
const ITEM_LABEL_PATTERN = /^([-*+]|\d+[.)])\s+(\*\*|`)?(r|req|ac|acc|pt|hc)\d+(\*\*|`)?[.:)]?\s+/i;

const VERIFICATION_INTENT_PATTERN = /통과|테스트|검사|검증|채점|체크|확인(하|해|할|돼|되|을)|어떻게\s*판단|합격/;

export function asksHowItIsVerified(question: string): boolean {
  return VERIFICATION_INTENT_PATTERN.test(question);
}

export function isBroadProblemRequest(question: string): boolean {
  return BROAD_REQUEST_PATTERN.test(question) || ITEM_NUMBER_PATTERN.test(question);
}

export function withoutItemLabel(markdown: string): string {
  return markdown.replace(ITEM_LABEL_PATTERN, '$1 ');
}
