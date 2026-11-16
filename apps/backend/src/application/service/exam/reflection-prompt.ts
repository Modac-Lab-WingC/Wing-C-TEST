import type { SubmittedFile } from '#domain/entity/exam/exam-record.entity.js';
import type { ReflectionMode } from '#domain/entity/exam/reflection-question.entity.js';
import { hasCandidateChanges, type WorkspaceChangeSummary } from '#domain/model/exam/workspace-change-summary.js';
import { diagnosisDeliverables, reflectionKinds } from '#domain/model/exam/reflection-rules.js';

import type { CodingTurnSummary, ReflectionSource } from './reflection-source.js';

const MAX_FILE_LENGTH = 4000;
const MAX_CODE_LENGTH = 24_000;
const MAX_TURNS = 12;
const MAX_TURN_MESSAGE_LENGTH = 400;
const MAX_TURN_REPLY_LENGTH = 500;
const MAX_QUESTION_LENGTH = 300;
const MAX_PROBLEM_LENGTH = 8000;
const MAX_DIFF_LENGTH = 12_000;
const MAX_FILE_DIFF_LENGTH = 2500;

const SYSTEM_HEAD = [
  '당신은 코딩 테스트를 막 마친 지원자에게 마무리 질문을 만드는 면접 보조자입니다.',
  '목표: 지원자가 요구 사항에 비추어 "왜" 그렇게 만들었는지 스스로 설명하게 하는 것입니다.',
  '규칙:',
];

const SYSTEM_BODY = [
  '- 한국어 존댓말, 쉬운 말. 한 질문은 한두 문장, 200자 이내. 지원자가 2~5문장으로 답할 수 있어야 합니다.',
  // 추가: 기억으로 답하기 쉽게 (후속질문 규칙)
  '- 지원자는 최종 제출 직후 기억에 기대어 답합니다. 그래서 답하기 쉽게 묻습니다:',
  '  - 질문 하나에는 한 가지만 묻습니다. "무엇을·왜·어떻게"를 한꺼번에 묻지 않습니다.',
  '  - 숫자·설정값·몇 번째 대화였는지 같은 세부를 기억해야 답할 수 있는 질문은 하지 않습니다. 장면을 짚는 데 필요한 세부는 질문 안에 직접 적어 줍니다.',
  '  - 좋은 예: "코딩 에이전트가 고쳐 준 OrderService.java를 그대로 제출하셨습니다. 그대로 두기로 한 이유는 무엇인가요?"',
  '  - 나쁜 예: "에이전트가 바꾼 설정값 세 개 중 무엇을 다시 고쳤고, 각각 왜, 어떻게 확인했나요?" (세부 기억이 필요하고, 여러 개를 한꺼번에 물음)',
  // 추가 끝
  '- 지원자의 실제 코드·대화에 나온 구체적인 이름(파일·함수·변수·요청 문장)을 하나 이상 넣어 그 지원자만의 질문으로 만듭니다.',
  '- 정답, 평가 기준, 숨은 테스트, 채점 결과를 묻거나 암시하지 않습니다. 지원자 코드에 없는 해결 방식을 질문에 넣어 힌트를 주지 않습니다.',
  '- 아래에 주어진 자료(지원자가 이미 본 것)만 근거로 씁니다. 사실을 지어내지 않습니다.',
  '- 원인이나 정답을 질문 안에서 단정하지 않습니다("~가 왜 문제를 일으키는지" 처럼 결론을 깔지 말고, 지원자가 스스로 진단하게 엽니다).',
  '- 지원자 코드가 실제로 쓰지 않은 API 옵션·파라미터·라이브러리 이름은 질문에 꺼내지 않습니다(대안을 알려 주는 힌트가 됨). 지원자가 쓴 것만 짚습니다.',
];

const SYSTEM_TAIL = [
  '- 2번 design: 최종 코드에서 보이는 구체적인 요구 하나(지원자가 알아낸 요구 사항 중)를 골라 왜 그 방식을 택했는지 묻습니다.',
  '- 3번 ai_collaboration: 코딩 에이전트 대화의 특정 순간을 짚어 그 제안을 받아들였는지·고쳤는지·버렸는지와 이유를 묻습니다. 대화가 거의 없으면 구현을 어떻게 검증했는지 묻습니다.',
  '- 지원자가 실제로 한 일만 전제로 질문합니다. "변경 요약"에서 시작 코드 그대로(변경 없음)인 파일을 지원자가 썼거나 고쳤다고 가정하지 않습니다.',
  '- 코드 변경이 없거나 시작 코드 그대로인 부분, 실행·검증 기록이 없는 부분은 "~를 작성하며", "~를 실행해 보며" 처럼 했다고 단정하지 말고, 제출물 자체에 대한 중립적인 질문("이 제출물이 요구 사항을 만족한다고 어떻게 판단하셨나요?")으로 묻습니다.',
  '- 시작 코드에 원래 있던 파일·함수는 지원자가 만든 것처럼 말하지 않습니다. 지원자가 추가하거나 수정한 파일·줄을 우선 짚습니다.',
  '- 테스트를 돌렸는지는 "실행·검증 기록"에 있는 사실만 근거로 합니다. 기록에 없다고 해서 안 돌렸다고 단정하지 않습니다(터미널 실행은 기록되지 않음).',
];

const MODE_RULES: Record<ReflectionMode, readonly string[]> = {
  diagnosis: [
    '- 질문은 정확히 3개이고 순서와 종류가 고정입니다: 1) diagnosis 2) design 3) ai_collaboration.',
    '- 1번 diagnosis: 2단계 제출물 중 원인 진단을 묻습니다. 1단계 구현이 이미 그 증상을 막았다면 그 근거를 설명하게 해도 됩니다. 코드 수정 자체는 묻지 않습니다(이미 제출함).',
  ],
  prevention: [
    '- 질문은 정확히 4개이고 순서와 종류가 고정입니다: 1) diagnosis 2) design 3) ai_collaboration 4) prevention.',
    '- 이 지원자는 1단계 제출로 응시를 마쳐 2단계(운영 장애 상황)를 진행하지 않았습니다. 지원자는 2단계 상황을 이 질문 화면에서 처음 봅니다. 채점·통과 여부는 질문에 꺼내지 않습니다.',
    '- 1번 diagnosis: 2단계 상황은 꺼내지 않습니다(4번에서 보여 줌). 1단계 제출물에서 운영 중에 문제가 생길 수 있다고 본 부분이 있었는지, 있었다면 무엇이었고 왜 그렇게 판단했는지 묻습니다. 코드 수정 자체는 묻지 않습니다(이미 제출함).',
    '- 4번 prevention: 화면에서 "2단계 상황" 원문을 질문 바로 위에 그대로 보여 줍니다. 질문에서 상황을 길게 다시 설명하지 말고 "위 상황"으로 가리키며, 그 증상이 지원자 구현에서는 왜 생기지 않는지 코드·설계·테스트 근거로 설명하게 합니다. 지원자 코드의 구체적인 이름을 하나 넣되, 원인이나 해결 기법의 이름을 질문에 적지 않습니다.',
  ],
};

const OUTPUT_RULE: Record<ReflectionMode, string> = {
  diagnosis:
    '- 출력은 JSON 하나만, 다른 글 없이: {"questions":[{"kind":"diagnosis","question":"..."},{"kind":"design","question":"..."},{"kind":"ai_collaboration","question":"..."}]}',
  prevention:
    '- 출력은 JSON 하나만, 다른 글 없이: {"questions":[{"kind":"diagnosis","question":"..."},{"kind":"design","question":"..."},{"kind":"ai_collaboration","question":"..."},{"kind":"prevention","question":"..."}]}',
};

export function reflectionSystemPrompt(mode: ReflectionMode): string {
  const [orderRule, ...firstRules] = MODE_RULES[mode];
  return [...SYSTEM_HEAD, orderRule, ...SYSTEM_BODY, ...firstRules, ...SYSTEM_TAIL, OUTPUT_RULE[mode]].join('\n');
}

function clip(text: string, limit: number): string {
  return text.length > limit ? `${text.slice(0, limit)}\n…(생략)` : text;
}

function codeSection(code: readonly SubmittedFile[], changes: WorkspaceChangeSummary | null): string {
  const parts: string[] = [];
  let used = 0;
  for (const file of code) {
    const block = `### ${file.path}${filePhase(file.path, changes)}\n\`\`\`\n${clip(file.content, MAX_FILE_LENGTH)}\n\`\`\``;
    if (used + block.length > MAX_CODE_LENGTH) {
      parts.push(`### ${file.path}${filePhase(file.path, changes)} (내용 생략)`);
      continue;
    }
    parts.push(block);
    used += block.length;
  }
  return parts.length === 0 ? '(src 파일 없음)' : parts.join('\n\n');
}

function filePhase(path: string, changes: WorkspaceChangeSummary | null): string {
  if (changes === null) {
    return '';
  }
  if (changes.added.includes(path)) {
    return ' [지원자가 추가한 파일]';
  }
  if (changes.modified.some((file) => file.path === path)) {
    return ' [지원자가 수정한 파일]';
  }
  return ' [시작 코드 그대로 — 지원자가 바꾸지 않음]';
}

function changeSection(changes: WorkspaceChangeSummary | null): string {
  if (changes === null) {
    return '(시작 코드와 비교하지 못함 → 지원자가 무엇을 직접 썼는지 단정하지 말 것)';
  }
  const list = (paths: readonly string[]): string => (paths.length === 0 ? '없음' : paths.join(', '));
  const lines = [
    `- 추가한 파일: ${list(changes.added)}`,
    `- 수정한 파일: ${list(changes.modified.map((file) => `${file.path}(+${String(file.addedLines)}/-${String(file.removedLines)})`))}`,
    `- 삭제한 파일: ${list(changes.removed)}`,
    `- 시작 코드 그대로(변경 없음): ${list(changes.unchanged)}`,
  ];
  if (!hasCandidateChanges(changes)) {
    lines.push('→ 지원자는 시작 코드를 전혀 바꾸지 않고 제출했습니다. 구현을 직접 작성했다고 전제하지 마세요.');
  }
  let used = 0;
  for (const file of changes.modified) {
    const block = `### ${file.path} 변경분 (- 시작 코드, + 지원자)\n\`\`\`\n${clip(file.diff, MAX_FILE_DIFF_LENGTH)}\n\`\`\``;
    if (used + block.length > MAX_DIFF_LENGTH) {
      lines.push(`### ${file.path} 변경분 (생략)`);
      continue;
    }
    lines.push(block);
    used += block.length;
  }
  return lines.join('\n');
}

function lastCheckLabel(source: ReflectionSource): string {
  const { lastCheck } = source.session;
  if (lastCheck === null) {
    return '기록 없음';
  }
  return lastCheck.kind === 'test' ? '테스트 실행 버튼으로 실행' : '제출 때 검사';
}

function verificationSection(source: ReflectionSource): string {
  const { submissions } = source.session;
  const lines = [
    `- 제출 기록: ${submissions.length === 0 ? '없음' : submissions.map((item) => item.stage).join(', ')}`,
    `- 마지막 검사: ${lastCheckLabel(source)}`,
    '- 터미널 명령 실행과 코딩 에이전트가 돌린 명령은 기록되지 않으므로, 테스트를 안 돌렸다고 단정하지 않는다.',
  ];
  return lines.join('\n');
}

function turnLine(turn: CodingTurnSummary, index: number): string {
  const edits = turn.editedPaths.length === 0 ? '' : `\n  AI가 고친 파일: ${turn.editedPaths.join(', ')}`;
  return `${String(index + 1)}. 지원자: ${clip(turn.message, MAX_TURN_MESSAGE_LENGTH)}\n  AI: ${clip(turn.reply, MAX_TURN_REPLY_LENGTH)}${edits}`;
}

function chatSection(turns: readonly CodingTurnSummary[]): string {
  if (turns.length === 0) {
    return '(코딩 에이전트를 쓰지 않음 → 3번은 구현을 어떻게 검증했는지 묻기)';
  }
  return turns.slice(-MAX_TURNS).map(turnLine).join('\n');
}

function questionSection(source: ReflectionSource): string {
  const questions = source.session.questions.map(
    (record, index) => `${String(index + 1)}. ${clip(record.question, MAX_QUESTION_LENGTH)}`,
  );
  return questions.length === 0 ? '(없음)' : questions.join('\n');
}

function stageTwoSections(source: ReflectionSource): string[] {
  const stageTwo = source.exam.stageTwo;
  if (source.mode === 'prevention') {
    return [`## 2단계 상황 (지원자는 진행하지 않음, 4번 질문 위에 원문이 보임)\n${stageTwo.scenario}`];
  }
  const deliverables = diagnosisDeliverables(stageTwo.deliverables);
  return [
    `## 2단계 상황\n${stageTwo.scenario}`,
    `## 2단계 서면 제출물 (1번 질문에 녹일 것)\n${deliverables.map((item) => `- ${item}`).join('\n') || '(없음)'}`,
  ];
}

export function buildReflectionPrompt(source: ReflectionSource): string {
  return [
    `# 과제: ${source.exam.title}`,
    `## 지원자가 알고 있는 문제 정의\n${clip(source.knownProblem, MAX_PROBLEM_LENGTH)}`,
    ...stageTwoSections(source),
    `## 지원자가 요청한 자료\n${source.materialTitles.join(', ') || '(없음)'}`,
    `## 지원자가 문제정의 에이전트에게 한 질문\n${questionSection(source)}`,
    `## 코딩 에이전트 대화 (${String(source.codingTurns.length)}회)\n${chatSection(source.codingTurns)}`,
    `## 변경 요약 (시작 코드 대비 지원자가 실제로 한 일)\n${changeSection(source.changes)}`,
    `## 실행·검증 기록\n${verificationSection(source)}`,
    `## 최종 제출 코드 (src)\n${codeSection(source.code, source.changes)}`,
    `위 자료로 마무리 질문 ${String(reflectionKinds(source.mode).length)}개를 JSON 으로만 출력하세요.`,
  ].join('\n\n');
}
