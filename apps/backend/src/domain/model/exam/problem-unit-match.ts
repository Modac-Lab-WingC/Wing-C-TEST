import type { ProblemUnit } from './problem-document.js';

export const MAX_UNITS_PER_QUESTION = 3;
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

export function questionTerms(question: string): string[] {
  const tokens = question
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => !STOPWORDS.has(token))
    .map(stripParticle)
    .filter((token) => token.length >= MIN_TERM_LENGTH && !STOPWORDS.has(token));
  return [...new Set(tokens)];
}

function scoreUnit(unit: ProblemUnit, terms: readonly string[]): number {
  const title = unit.markdown.startsWith('#') ? unit.title.toLowerCase() : '';
  const body = unit.markdown.toLowerCase();
  return terms.reduce((score, term) => score + (body.includes(term) ? 1 : 0) + (title.includes(term) ? 1 : 0), 0);
}

export function matchUnitsByTerms(units: readonly ProblemUnit[], question: string): ProblemUnit[] {
  const terms = questionTerms(question);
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

export function unitCatalogPrompt(units: readonly ProblemUnit[], question: string): string {
  const lines = units.map((unit) => `${unit.id} [${unit.section}] ${unit.title}`).join('\n');
  return [
    `항목 목록:\n${lines}`,
    `지원자 질문:\n${question}`,
    `질문이 구체적으로 묻는 내용이 담긴 항목 id 를 최대 ${String(MAX_UNITS_PER_QUESTION)}개, 쉼표로 구분해 답하라.`,
    `"전부 알려 줘"처럼 막연한 요청이거나 맞는 항목이 없으면 ${NO_UNIT} 라고만 답하라.`,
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
