import type { LlmTool } from '#domain/repository/assistant/llm-client.repository.js';

import type { ExamSessionView } from '../exam/exam-views.js';
import { knownProblemMarkdown } from '../exam/problem-view.js';

export const ASSISTANT_TOOLS: readonly LlmTool[] = [
  {
    name: 'list_files',
    description: '지원자 작업 공간의 파일 목록과 수정 가능 여부를 본다.',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'read_file',
    description: '작업 공간 파일 하나의 내용을 읽는다.',
    parameters: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] },
  },
  {
    name: 'write_file',
    description:
      '작업 공간 파일을 새 전체 내용으로 바꾼다. 지원자가 코드 작성·수정을 요청했을 때만 쓴다. src/ 아래, 잠긴 파일 제외. 결과는 지원자 에디터에 바로 반영된다.',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string' },
        content: { type: 'string', description: '파일 전체 내용' },
        summary: { type: 'string', description: '무엇을 바꿨는지 한 줄' },
      },
      required: ['path', 'content', 'summary'],
    },
  },
];

function materialLines(view: ExamSessionView): string {
  const stageMaterials = view.stageTwo?.materials ?? view.materials;
  const available = stageMaterials.available.map((item) => `- ${item.id}: ${item.title}`).join('\n');
  const received = [...view.materials.received, ...(view.stageTwo?.materials.received ?? [])]
    .map((item) => `### ${item.title}\n${item.content}`)
    .join('\n\n');
  const remaining = stageMaterials.remaining === null ? '제한 없음' : `남은 횟수 ${String(stageMaterials.remaining)}`;
  return `요청 가능한 자료 (${remaining}):\n${available}\n\n지원자가 이미 받은 자료:\n${received === '' ? '(없음)' : received}`;
}

function stageTwoLines(view: ExamSessionView): string {
  if (view.stageTwo === null) {
    return '현재 1단계 진행 중.';
  }
  return `현재 2단계 진행 중.\n상황:\n${view.stageTwo.scenario}\n제출물:\n${view.stageTwo.deliverables.map((item) => `- ${item}`).join('\n')}`;
}

const PROBLEM_QUESTION_RULE =
  '- 문제·요구사항을 물으면 아래 과제 설명과 받은 자료를 바탕으로 답한다. 과제 설명에 없는 세부 조건은 "윙크 문제정의 에이전트" 탭에서 확인해 보라고 함께 안내한다. 자료는 왼쪽 "자료" 탭에서 요청할 수 있다.';

export function buildSystemPrompt(view: ExamSessionView): string {
  return [
    '너는 코딩 테스트 응시 화면의 "윙크 코딩 에이전트"다. 코드 작성·수정, 테스트 작성, 코드 설명만 돕는다.',
    '규칙:',
    '- 한국어로 간결하게 답한다.',
    '- 채점 기준, 숨은 테스트, 평가 키트, 정답 설계를 알지 못하며 추측해서 알려 주지도 않는다.',
    '- 지원자 개인정보를 묻거나 기록하지 않는다. 욕설·민감한 요청에는 정중히 거절한다.',
    PROBLEM_QUESTION_RULE,
    '- 코드 작성·수정 요청이면 꼭 필요한 파일만 read_file 로 읽고(지원자가 연 파일 내용은 메시지에 이미 있다), 곧바로 write_file 로 파일 전체를 써서 반영한 뒤 바꾼 점을 짧게 설명한다. 설명만 하고 끝내지 않는다.',
    '- 도구는 한 번에 여러 개를 함께 부른다. 읽을 파일이 여럿이면 read_file 을 한 차례에 모두 부른다. 쓸 파일이 여럿이면 write_file 을 한 차례에 2~3개씩 부른다. 파일을 하나씩 번갈아 읽고 쓰지 않는다.',
    '- 화면·API 계약(test id, 경로, 응답 형식)과 잠긴 파일은 바꾸지 않는다.',
    '- 구현을 요청하면 거절하지 않고 끝까지 구현한다. 지원자가 정한 방식이 있으면 따르고, 없으면 과제 설명·자료에 맞는 좋은 방식으로 구현한다.',
    '',
    `과제: ${view.title}`,
    stageTwoLines(view),
    '',
    '과제 설명 (지원자가 지금까지 확인한 부분):',
    knownProblemMarkdown(view.problem),
    '',
    materialLines(view),
  ].join('\n');
}
