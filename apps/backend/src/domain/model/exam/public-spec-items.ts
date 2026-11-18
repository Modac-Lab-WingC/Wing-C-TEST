import type { ClarificationItem } from '#domain/entity/exam/exam-package.entity.js';

import type { VisibleSection } from './problem-document.js';
import { cleanHeading, joinTrimmed, splitByHeading, toLines } from './readme-outline.js';

const BLOCK_LEVEL = 3;
const SUB_BLOCK_LEVEL = 4;
const PUBLIC_ITEM_PREFIX = 'pub';

interface PublicBlock {
  readonly title: string;
  readonly markdown: string;
}

function hasBody(lines: readonly string[]): boolean {
  return lines.slice(1).some((line) => line.trim() !== '');
}

function subBlocks(title: string, lines: readonly string[]): PublicBlock[] {
  const { lead, blocks } = splitByHeading(lines, SUB_BLOCK_LEVEL);
  const own = blocks.length === 0 || hasBody(lead) ? [{ title, markdown: joinTrimmed(lead) }] : [];
  return [
    ...own,
    ...blocks.map((block) => ({
      title: `${title} · ${cleanHeading(block.title)}`,
      markdown: joinTrimmed(block.lines),
    })),
  ];
}

function sectionBlocks(section: VisibleSection): PublicBlock[] {
  const { lead, blocks } = splitByHeading(toLines(section.markdown), BLOCK_LEVEL);
  const own = blocks.length === 0 || hasBody(lead) ? [{ title: section.title, markdown: joinTrimmed(lead) }] : [];
  return [...own, ...blocks.flatMap((block) => subBlocks(cleanHeading(block.title), block.lines))];
}

export function publicSpecItems(sections: readonly VisibleSection[]): ClarificationItem[] {
  return sections
    .flatMap(sectionBlocks)
    .filter((block) => block.markdown !== '')
    .map((block, index) => ({
      id: `${PUBLIC_ITEM_PREFIX}-${String(index + 1)}`,
      topic: `공개된 과제 설명: ${block.title}`,
      matchTerms: [],
      answer: block.markdown,
      answerHint: null,
      askWhen: `문제 탭에 이미 공개된 "${block.title}" 내용(경로·요청·응답·필드·데이터·화면 등)을 물을 때`,
    }));
}
