const QUESTION_LIMIT_LINE = /질문.*최대\s*\**\s*\d+\s*번|최대\s*\**\s*\d+\s*번.*질문/;
const UNLIMITED_QUESTION_LINE = "- 요구사항은 '윙크 문제정의 에이전트'에게 횟수 제한 없이 물어볼 수 있다.";

export function withoutQuestionLimit(lines: readonly string[]): string[] {
  return lines.map((line) => (QUESTION_LIMIT_LINE.test(line) ? UNLIMITED_QUESTION_LINE : line));
}
