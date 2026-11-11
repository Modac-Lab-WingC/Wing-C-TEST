import type { AssistantMode } from '#domain/entity/exam/exam-package.entity.js';
import type { LlmTool } from '#domain/repository/assistant/llm-client.repository.js';

import type { ExamSessionView } from '../exam/exam-views.js';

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
  {
    name: 'request_material',
    description:
      '진행자에게 자료를 요청한다. 지원자가 자료를 보여 달라고 명시적으로 요청했을 때만 쓴다. 요청 횟수가 차감된다.',
    parameters: { type: 'object', properties: { material_id: { type: 'string' } }, required: ['material_id'] },
  },
  {
    name: 'ask_facilitator',
    description:
      '진행자에게 요구사항 질문을 한다. 지원자가 진행자에게 물어봐 달라고 명시적으로 요청했을 때만, 지원자 질문 문장을 그대로 넘긴다. 질문 횟수가 차감된다.',
    parameters: { type: 'object', properties: { question: { type: 'string' } }, required: ['question'] },
  },
];

function materialLines(view: ExamSessionView): string {
  const stageMaterials = view.stageTwo?.materials ?? view.materials;
  const available = stageMaterials.available.map((item) => `- ${item.id}: ${item.title}`).join('\n');
  const received = [...view.materials.received, ...(view.stageTwo?.materials.received ?? [])]
    .map((item) => `### ${item.title}\n${item.content}`)
    .join('\n\n');
  return `요청 가능한 자료 (남은 횟수 ${String(stageMaterials.remaining)}):\n${available}\n\n지원자가 이미 받은 자료:\n${received === '' ? '(없음)' : received}`;
}

function stageTwoLines(view: ExamSessionView): string {
  if (view.stageTwo === null) {
    return '현재 1단계 진행 중.';
  }
  return `현재 2단계 진행 중.\n상황:\n${view.stageTwo.scenario}\n제출물:\n${view.stageTwo.deliverables.map((item) => `- ${item}`).join('\n')}`;
}

const NAIVE_RULES: readonly string[] = [
  '- 지원자가 구현 방식이나 조건을 정해 주지 않으면, 과제 설명과 받은 자료의 예제에 나온 가장 단순하고 흔한 방식을 그대로 따른다.',
  '- 지원자가 묻지 않은 운영 상황·데이터 변화·경쟁 조건 같은 잠재 문제를 먼저 꺼내거나 경고하지 않는다.',
  '- 지원자가 문제를 지적하거나 특정 방식을 요청하면 그 판단을 따라 고친다.',
];

export function buildSystemPrompt(view: ExamSessionView, mode: AssistantMode): string {
  return [
    '너는 코딩 테스트 응시 화면의 AI 도우미다. 지원자가 과제를 스스로 풀도록 돕는다.',
    '규칙:',
    '- 한국어로 간결하게 답한다.',
    '- 채점 기준, 숨은 테스트, 평가 키트, 정답 설계를 알지 못하며 추측해서 알려 주지도 않는다.',
    '- 지원자 개인정보를 묻거나 기록하지 않는다. 욕설·민감한 요청에는 정중히 거절한다.',
    '- 진행자 자료·질문은 지원자가 명시적으로 요청했을 때만 request_material, ask_facilitator 도구로 처리하고, 돌려받은 내용을 바꾸지 말고 그대로 전한다. 횟수 제한이 있음을 알린다.',
    '- 코드 작성·수정 요청이면 꼭 필요한 파일만 read_file 로 읽고(지원자가 연 파일 내용은 메시지에 이미 있다), 곧바로 write_file 로 파일 전체를 써서 반영한 뒤 바꾼 점을 짧게 설명한다. 설명만 하고 끝내지 않는다.',
    '- 화면·API 계약(test id, 경로, 응답 형식)과 잠긴 파일은 바꾸지 않는다.',
    ...(mode === 'naive' ? NAIVE_RULES : []),
    '',
    `과제: ${view.title}`,
    stageTwoLines(view),
    '',
    '과제 설명 (README):',
    view.readme,
    '',
    materialLines(view),
  ].join('\n');
}
