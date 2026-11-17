import { withoutItemLabel } from './problem-question-scope.js';
import { withoutQuestionLimit } from './question-limit-notice.js';
import { cleanHeading, joinTrimmed, normalizeHeading, splitByHeading, toLines } from './readme-outline.js';

export interface ProblemUnit {
  readonly id: string;
  readonly section: string;
  readonly title: string;
  readonly markdown: string;
}

export interface DiscoverableSection {
  readonly title: string;
  readonly units: readonly ProblemUnit[];
}

export interface VisibleSection {
  readonly title: string;
  readonly markdown: string;
}

export interface ProblemDocument {
  readonly intro: string;
  readonly visibleSections: readonly VisibleSection[];
  readonly discoverable: readonly DiscoverableSection[];
  readonly hiddenLabels: readonly string[];
}

export const ACCEPTANCE_SECTION = '공개 수용 기준';
export const ENVIRONMENT_SECTION = '입력 환경';

const UNIT_PREFIXES: ReadonlyMap<string, string> = new Map([
  [normalizeHeading('요구 사항'), 'req'],
  [normalizeHeading(ACCEPTANCE_SECTION), 'acc'],
  [normalizeHeading('화면·API 계약'), 'api'],
  [normalizeHeading('API 계약'), 'api'],
]);
const BULLET_PATTERN = /^([-*+]|\d+[.)])\s+/;
const MAX_TITLE_LENGTH = 60;
const SUBSECTION_LEVEL = 3;
const ENVIRONMENT_PREFIX = 'env';
const ENVIRONMENT_LABEL_PATTERN = /^([-*+])\s+`([a-z]+\d+)`\s*/i;
const ITEM_LABEL = /^\s*([-*+]|\d+[.)])\s+(\*\*|`)?([a-z]+\d+)(\*\*|`)?[.:)]?\s/i;

interface HiddenSplit {
  readonly lines: readonly string[];
  readonly units: readonly ProblemUnit[];
  readonly hiddenLines: readonly string[];
}

function itemLabels(lines: readonly string[]): string[] {
  return lines.flatMap((line) => ITEM_LABEL.exec(line)?.[3] ?? []);
}

function shortTitle(text: string): string {
  const plain = text.replace(BULLET_PATTERN, '').replace(/[`*_]/g, '').trim();
  return plain.length > MAX_TITLE_LENGTH ? `${plain.slice(0, MAX_TITLE_LENGTH)}…` : plain;
}

function bulletChunks(lines: readonly string[]): string[][] | null {
  const lead: string[] = [];
  const bullets: string[][] = [];
  for (const line of lines) {
    if (BULLET_PATTERN.test(line)) {
      bullets.push([line]);
    } else {
      (bullets.at(-1) ?? lead).push(line);
    }
  }
  if (bullets.length === 0) {
    return null;
  }
  return joinTrimmed(lead) === '' ? bullets : [lead, ...bullets];
}

function subsectionChunks(lines: readonly string[]): string[][] | null {
  const { lead, blocks } = splitByHeading(lines, SUBSECTION_LEVEL);
  if (blocks.length === 0) {
    return null;
  }
  const chunks = blocks.map((block) => [...block.lines]);
  return joinTrimmed(lead) === '' ? chunks : [[...lead], ...chunks];
}

function unitTitle(chunk: readonly string[], sectionTitle: string): string {
  const first = chunk.find((line) => line.trim() !== '') ?? '';
  const heading = /^###\s+(.*)$/.exec(first);
  if (heading !== null) {
    return cleanHeading(heading[1] ?? '');
  }
  return BULLET_PATTERN.test(first) ? shortTitle(withoutItemLabel(first)) : sectionTitle;
}

function sectionUnits(title: string, body: readonly string[], sectionIndex: number): ProblemUnit[] {
  const chunks = subsectionChunks(body) ?? bulletChunks(body) ?? [[...body]];
  const prefix = UNIT_PREFIXES.get(normalizeHeading(title)) ?? `sec${String(sectionIndex + 1)}`;
  return chunks
    .map((chunk) => ({ chunk, markdown: withoutItemLabel(joinTrimmed(chunk)) }))
    .filter((item) => item.markdown !== '')
    .map((item, index) => ({
      id: `${prefix}-${String(index + 1)}`,
      section: title,
      title: unitTitle(item.chunk, title),
      markdown: item.markdown,
    }));
}

function environmentUnit(chunk: readonly string[]): ProblemUnit {
  const markdown = joinTrimmed(chunk).replace(ENVIRONMENT_LABEL_PATTERN, '$1 ');
  return { id: '', section: ENVIRONMENT_SECTION, title: shortTitle(markdown), markdown };
}

function withoutEnvironment(lines: readonly string[]): HiddenSplit {
  const target = normalizeHeading(ENVIRONMENT_SECTION);
  const { lead, blocks } = splitByHeading(lines, SUBSECTION_LEVEL);
  const hidden = blocks.filter((block) => normalizeHeading(block.title) === target);
  if (hidden.length === 0) {
    return { lines, units: [], hiddenLines: [] };
  }
  const body = hidden.flatMap((block) => block.lines.slice(1));
  const bullets = (bulletChunks(body) ?? []).filter((chunk) => BULLET_PATTERN.test(chunk[0] ?? ''));
  return {
    lines: [...lead, ...blocks.filter((block) => !hidden.includes(block)).flatMap((block) => block.lines)],
    units: bullets.map(environmentUnit),
    hiddenLines: body,
  };
}

function environmentSection(units: readonly ProblemUnit[]): DiscoverableSection[] {
  if (units.length === 0) {
    return [];
  }
  return [
    {
      title: ENVIRONMENT_SECTION,
      units: units.map((unit, index) => ({ ...unit, id: `${ENVIRONMENT_PREFIX}-${String(index + 1)}` })),
    },
  ];
}

export function parseProblemDocument(readme: string, discoverableSections: readonly string[]): ProblemDocument {
  const hidden = new Set(discoverableSections.map(normalizeHeading));
  const { lead, blocks } = splitByHeading(toLines(readme), 2);
  const visibleSections: VisibleSection[] = [];
  const discoverable: DiscoverableSection[] = [];
  const environment: ProblemUnit[] = [];
  const hiddenLabels: string[] = [];
  blocks.forEach((block, index) => {
    const split = withoutEnvironment(block.lines);
    environment.push(...split.units);
    hiddenLabels.push(...itemLabels(split.hiddenLines));
    if (hidden.has(normalizeHeading(block.title))) {
      hiddenLabels.push(...itemLabels(split.lines));
      discoverable.push({ title: block.title, units: sectionUnits(block.title, split.lines.slice(1), index) });
    } else {
      visibleSections.push({ title: block.title, markdown: joinTrimmed(withoutQuestionLimit(split.lines)) });
    }
  });
  return {
    intro: joinTrimmed(lead),
    visibleSections,
    discoverable: [...discoverable, ...environmentSection(environment)],
    hiddenLabels,
  };
}

export function problemUnits(document: ProblemDocument): ProblemUnit[] {
  return document.discoverable.flatMap((section) => section.units);
}

export function acceptanceUnits(document: ProblemDocument): readonly ProblemUnit[] | null {
  const target = normalizeHeading(ACCEPTANCE_SECTION);
  return document.discoverable.find((section) => normalizeHeading(section.title) === target)?.units ?? null;
}

export function publicReadme(document: ProblemDocument): string {
  return [document.intro, ...document.visibleSections.map((section) => section.markdown)]
    .filter((part) => part !== '')
    .join('\n\n');
}
