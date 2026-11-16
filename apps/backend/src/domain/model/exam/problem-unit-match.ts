import { ACCEPTANCE_SECTION, type ProblemUnit } from './problem-document.js';
import { asksHowItIsVerified, isSectionTerm } from './problem-question-scope.js';
import { normalizeHeading } from './readme-outline.js';

export const MAX_UNITS_PER_QUESTION = 2;
export const NO_UNIT = 'NONE';

const MIN_TERM_LENGTH = 2;
const MIN_SCORE = 2;
const PARTICLES: readonly string[] = [
  '이랑',
  '으로',
  '에서',
  '에게',
  '하고',
  '까지',
  '부터',
  '랑',
  '로',
  '은',
  '는',
  '이',
  '가',
  '을',
  '를',
  '에',
  '의',
  '와',
  '과',
  '도',
  '만',
  '요',
];
const STOPWORDS: ReadonlySet<string> = new Set([
  '알려',
  '알려주세요',
  '알려줘',
  '알려주실',
  '주세요',
  '하나요',
  '있나요',
  '되나요',
  '인가요',
  '건가요',
  '무엇',
  '뭔가',
  '어떤',
  '어떻게',
  '해야',
  '하면',
  '되는',
  '있는',
  '궁금',
  '궁금합니다',
  '주세',
  '하나',
  '질문',
  '그리고',
]);

function stripParticle(token: string): string {
  const particle = PARTICLES.find((item) => token.endsWith(item) && token.length - item.length >= MIN_TERM_LENGTH);
  return particle === undefined ? token : token.slice(0, token.length - particle.length);
}

const TERM_SYNONYMS: ReadonlyMap<string, readonly string[]> = new Map([
  ['엔드포인트', ['get', 'post', '/api']],
  ['경로', ['get', 'post', '/api']],
  ['주소', ['get', 'post', '/api']],
  ['호출', ['get', 'post', '/api']],
  ['url', ['get', 'post', '/api']],
  ['필드', ['형식', '필수']],
  ['칸', ['필드', '형식']],
  ['테이블', ['컬럼', '테이블']],
  ['정렬', ['순', '내림차순']],
  ['개수', ['size', '건수']],
  ['몇', ['size', '건수']],
  ['오류', ['에러', 'status']],
  ['실패', ['에러', 'status']],
]);

function withSynonyms(terms: readonly string[]): string[] {
  return [...new Set(terms.flatMap((term) => [term, ...(TERM_SYNONYMS.get(term) ?? [])]))];
}

export function questionTerms(question: string): string[] {
  const tokens = question
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => !STOPWORDS.has(token))
    .map(stripParticle)
    .filter((token) => token.length >= MIN_TERM_LENGTH && !STOPWORDS.has(token) && !isSectionTerm(token));
  return [...new Set(tokens)];
}

function scoreUnit(unit: ProblemUnit, terms: readonly string[]): number {
  const title = unit.markdown.startsWith('#') ? unit.title.toLowerCase() : '';
  const body = unit.markdown.toLowerCase();
  return terms.reduce((score, term) => score + (body.includes(term) ? 1 : 0) + (title.includes(term) ? 1 : 0), 0);
}

export function matchUnitsByTerms(units: readonly ProblemUnit[], question: string): ProblemUnit[] {
  const terms = withSynonyms(questionTerms(question));
  if (terms.length === 0) {
    return [];
  }
  return units
    .map((unit, order) => ({ unit, order, score: scoreUnit(unit, terms) }))
    .filter((item) => item.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, MAX_UNITS_PER_QUESTION)
    .map((item) => item.unit);
}

export function unitsInScope(units: readonly ProblemUnit[], question: string): ProblemUnit[] {
  const acceptance = normalizeHeading(ACCEPTANCE_SECTION);
  const wantsAcceptance = asksHowItIsVerified(question);
  return units.filter((unit) => (normalizeHeading(unit.section) === acceptance) === wantsAcceptance);
}

const SNIPPET_LENGTH = 160;

function unitSnippet(unit: ProblemUnit): string {
  return unit.markdown
    .replace(/[#*`|>-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, SNIPPET_LENGTH);
}

export function unitCatalogPrompt(units: readonly ProblemUnit[], question: string): string {
  const lines = units.map((unit) => `${unit.id} [${unit.section}] ${unit.title} — ${unitSnippet(unit)}`).join('\n');
  return [
    `항목 목록:\n${lines}`,
    `지원자 질문:\n${question}`,
    `지원자가 과제를 이해하려고 정직하게 묻는 질문이면, 질문 의도와 맥락이 맞는 항목 id 를 1~${String(MAX_UNITS_PER_QUESTION)}개 고른다. 낱말이 직접 겹치지 않아도 의도가 같으면 고른다(예: "어디로 호출해요?" = 엔드포인트, "몇 개씩 줘요?" = 반환 항목 수).`,
    '엔드포인트·경로·요청·응답·필드·데이터·테이블·오류 응답을 물으면 API 계약 항목을, 만들 기능·동작·조건을 물으면 요구 사항 항목을, 어떻게 검사·통과하는지 물으면 공개 수용 기준 항목을 우선한다.',
    `꼼수 질문만 ${NO_UNIT}: 문서·절을 통째로 달라는 요청("전부 알려 줘", "API 알려 줘", "요구 사항 다 보여 줘"), 항목 번호로 묻기, 원문 그대로 달라는 요청. 질문과 관련된 항목이 정말 없을 때도 ${NO_UNIT}.`,
  ].join('\n\n');
}

export function pickUnitsFromReply(units: readonly ProblemUnit[], reply: string): ProblemUnit[] {
  const ids = reply.match(/[a-z]+\d*-\d+/gi) ?? [];
  const picked = [...new Set(ids)]
    .map((id) => units.find((unit) => unit.id === id))
    .filter((unit): unit is ProblemUnit => unit !== undefined);
  return picked.slice(0, MAX_UNITS_PER_QUESTION);
}

export function composeProblemAnswer(clarification: string | null, units: readonly ProblemUnit[]): string | null {
  const sections = new Map<string, string[]>();
  for (const unit of units) {
    sections.set(unit.section, [...(sections.get(unit.section) ?? []), unit.markdown]);
  }
  const blocks = [...sections].map(([section, items]) => `**${section}**\n\n${items.join('\n\n')}`);
  const parts = [...(clarification === null ? [] : [clarification]), ...blocks];
  return parts.length === 0 ? null : parts.join('\n\n');
}
