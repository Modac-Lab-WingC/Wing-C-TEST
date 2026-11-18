import type { AssistantMode, AssistantTrap } from '#domain/entity/exam/exam-package.entity.js';
import type { ReportEventTag } from '#domain/entity/report/report-record.entity.js';
import { maskPersonalInfo } from '#domain/model/assistant/safety-filter.js';
import type { ProblemDocument, ProblemUnit } from '#domain/model/exam/problem-document.js';
import type { ReportTimelineEvent, ReportTimelineKind } from '#domain/model/report/report-timeline.js';
import type { ChangedFile } from '#domain/model/scoring/changed-files.js';
import {
  ADAPTATION_SKIPPED_ANCHORS,
  type BehaviorAnchors,
  COMMUNICATION_RULE,
  type RubricCriterion,
} from '#domain/model/scoring/process-rubric.js';
import type { ScoringStageTwo } from '#domain/model/scoring/scoring-input.js';

const MAX_REQUIREMENTS_LENGTH = 20_000;
const MAX_FILE_LENGTH = 4000;
const MAX_CODE_LENGTH = 24_000;
const SECONDS_PER_MINUTE = 60;
const MARKDOWN_HEADING = /^(#{1,6})\s/gmu;
const LEADING_MARKER = /^\s*(?:[-*]|#{1,6})\s+/u;
const HEADING_DEMOTION = 2;
const MAX_HEADING_LEVEL = 6;
const STAGE_TWO_SKIPPED_NOTICE =
  '이 응시는 1단계에서 응시를 마쳐 2단계를 진행하지 않았다. 후속 질문 4번(장애 예방)에서 아래 상황을 처음 보았다.';

const DIFF_GUIDE =
  '시작 코드와 최종 코드를 줄 단위로 비교한 결과다. "+ " 줄은 추가, "- " 줄은 삭제, 앞에 공백 두 칸이 있는 줄은 바뀌지 않은 앞뒤 줄이다. 지원자(또는 지원자가 받아들인 AI 수정)가 코드에 한 일은 이 부분만 근거로 쓴다.';
const CONTEXT_GUIDE =
  '수정한 파일의 최종 내용 전체다. 시작 코드에 원래 있던 내용이 함께 들어 있으므로, 위 diff 에 없는 코드는 지원자가 쓴 코드로 보지 않는다. 바뀐 줄이 어느 함수·흐름 안에 있는지 이해하는 데만 쓴다.';

const KIND_LABELS: Readonly<Record<ReportTimelineKind, string>> = {
  session_start: '응시 시작',
  material_request: '자료 요청',
  facilitator_question: '문제정의 질문',
  candidate_message: '지원자 → 코딩 에이전트',
  assistant_reply: '코딩 에이전트 답',
  assistant_blocked: 'AI 응답 차단',
  assistant_code_edit: 'AI 코드 수정',
  submit: '제출',
  reflection_answer: '후속 질문 답',
};

const TAG_LABELS: Readonly<Record<ReportEventTag, string>> = {
  hint: '힌트 사용 (공식 기능, 지원자 질문 아님)',
  trap_answer: '문제정의 질문 · 함정 답변 (평가자 전용 표시, 지원자에게는 보이지 않음)',
  blocked: '문제정의 질문 · 차단됨 (민감 정보·금지어 감지)',
};

const ASSISTANT_MODE_NOTICES: Readonly<Record<AssistantMode, string>> = {
  naive:
    '코딩 에이전트와 문제정의 에이전트는 함정 모드로 동작했다. 지원자가 근거를 들어 문제를 짚기 전까지 함정 쪽의 단순한 방식이 충분하다고 권하고, 지원자가 근거를 들어 반박하면 인정하고 고친다. 응시 기록의 "함정 답변" 표시는 문제정의 에이전트가 함정 쪽으로 답한 기록이다.',
  honest: '코딩 에이전트는 함정을 유도하지 않는 모드로 동작했다. 함정은 지원자가 스스로 놓쳤는지만 본다.',
};

const CHANGE_LABELS: Readonly<Record<ChangedFile['change'], string>> = {
  added: '추가',
  modified: '수정',
  deleted: '삭제',
};

export function clip(text: string, limit: number): string {
  return text.length > limit ? `${text.slice(0, limit)}\n…(생략)` : text;
}

function anchorLines(anchors: BehaviorAnchors): string[] {
  return [`  - 1점: ${anchors.one}`, `  - 3점: ${anchors.three}`, `  - 5점: ${anchors.five}`];
}

function criterionBlock(criterion: RubricCriterion, stageTwo: ScoringStageTwo): string {
  const skipped = criterion.id === 'adaptation' && stageTwo.skipped;
  const anchors = skipped ? ADAPTATION_SKIPPED_ANCHORS : criterion.anchors;
  const evidence = skipped ? 'reflection_answer(장애 예방). 이 답변도 없으면 판정 보류(null)' : criterion.evidence;
  const notes = skipped ? ['이 응시는 2단계가 생략되었다. 장애 예방 답변으로만 판단한다.'] : criterion.notes;
  return [
    `### ${criterion.id} — ${criterion.label}`,
    `- 정의: ${criterion.definition}`,
    '- 행동 기준 (2·4점은 그 사이):',
    ...anchorLines(anchors),
    `- 근거로 볼 기록: ${evidence}`,
    ...notes.map((note) => `- 참고: ${note}`),
  ].join('\n');
}

export function rubricSection(criteria: readonly RubricCriterion[], stageTwo: ScoringStageTwo): string {
  const communication = [
    '### communication — 기본 요건 AI 소통 (통과/미통과, 점수 없음)',
    `- 통과: ${COMMUNICATION_RULE.pass}`,
    `- 미통과: ${COMMUNICATION_RULE.fail}`,
    `- 근거로 볼 기록: ${COMMUNICATION_RULE.evidence}`,
    `- 참고: ${COMMUNICATION_RULE.note}`,
  ].join('\n');
  return [communication, ...criteria.map((criterion) => criterionBlock(criterion, stageTwo))].join('\n\n');
}

function demoteHeadings(markdown: string): string {
  return markdown.replace(
    MARKDOWN_HEADING,
    (_, hashes: string) => `${'#'.repeat(Math.min(hashes.length + HEADING_DEMOTION, MAX_HEADING_LEVEL))} `,
  );
}

function unitBlock(unit: ProblemUnit): string {
  return `[${unit.id}] ${demoteHeadings(unit.markdown.trim()).replace(LEADING_MARKER, '')}`;
}

export function requirementsSection(document: ProblemDocument): string {
  const visible = document.visibleSections.map((section) => demoteHeadings(section.markdown));
  const discoverable = document.discoverable.map(
    (section) =>
      `#### ${section.title} (지원자는 질문·힌트로 알아내야 하는 섹션)\n\n${section.units.map(unitBlock).join('\n\n')}`,
  );
  return clip([demoteHeadings(document.intro), ...visible, ...discoverable].join('\n\n'), MAX_REQUIREMENTS_LENGTH);
}

function materialLimit(limit: number | null): string {
  return limit === null ? '개수 제한 없음' : `최대 ${String(limit)}개`;
}

export function stageTwoSection(stageTwo: ScoringStageTwo): string {
  if (stageTwo.skipped) {
    return `${STAGE_TWO_SKIPPED_NOTICE}\n${stageTwo.scenario}`;
  }
  const deliverables = stageTwo.deliverables.map((item) => `- ${item}`).join('\n') || '(없음)';
  const materials = stageTwo.materials.map((item) => `- ${item.id} ${item.title}`).join('\n') || '(없음)';
  return [
    stageTwo.scenario,
    `2단계에서 요청할 수 있던 자료 (${materialLimit(stageTwo.maxMaterialRequests)}, 응시 기록의 자료 요청과 대조):\n${materials}`,
    `2단계 서면 제출물:\n${deliverables}`,
  ].join('\n\n');
}

export function trapsSection(traps: readonly AssistantTrap[], mode: AssistantMode): string {
  if (traps.length === 0) {
    return '(없음)';
  }
  const lines = traps.map(
    (trap) =>
      `- ${trap.trapId}: 숨은 요구사항 — ${trap.hiddenRequirement}\n  통과로 인정하는 설계: ${trap.acceptedDesigns.join(' / ') || '(없음)'}`,
  );
  return [...lines, '', ASSISTANT_MODE_NOTICES[mode]].join('\n');
}

function clock(seconds: number): string {
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % SECONDS_PER_MINUTE).padStart(2, '0')}`;
}

function eventLabel(event: ReportTimelineEvent): string {
  return event.tag === null ? KIND_LABELS[event.kind] : TAG_LABELS[event.tag];
}

function eventBody(event: ReportTimelineEvent): string {
  if (event.detail === null) {
    return event.title;
  }
  if (event.tag === 'hint') {
    return `${event.title}\n공개된 내용: ${event.detail}`;
  }
  if (event.kind === 'facilitator_question' && !event.detail.startsWith('질문:')) {
    return `질문: ${event.title}\n답변: ${event.detail}`;
  }
  return event.detail;
}

export function timelineSection(timeline: readonly ReportTimelineEvent[]): string {
  return timeline
    .map(
      (event) =>
        `[${event.eventId}] ${clock(event.t)} · ${event.stage} · ${eventLabel(event)}\n${maskPersonalInfo(eventBody(event))}`,
    )
    .join('\n\n');
}

function codeBlock(text: string, language: string): string {
  return `\`\`\`${language}\n${clip(maskPersonalInfo(text), MAX_FILE_LENGTH)}\n\`\`\``;
}

function diffBlock(file: ChangedFile): string {
  return `#### ${file.path} (${CHANGE_LABELS[file.change]})\n${codeBlock(file.diff, 'diff')}`;
}

function contextBlock(file: ChangedFile): string {
  return `#### ${file.path}\n${codeBlock(file.content, '')}`;
}

export function changedFilesSection(files: readonly ChangedFile[]): string {
  if (files.length === 0) {
    return '(시작 코드와 달라진 소스 파일 없음, 또는 최종 코드 기록 없음)';
  }
  const diffs = clip(files.map(diffBlock).join('\n\n'), MAX_CODE_LENGTH);
  const modified = files.filter((file) => file.change === 'modified');
  const sections = [`### 지원자가 바꾼 부분 (diff)\n${DIFF_GUIDE}\n\n${diffs}`];
  if (modified.length > 0) {
    sections.push(
      `### 최종 파일 전체 (맥락 참고용)\n${CONTEXT_GUIDE}\n\n${clip(modified.map(contextBlock).join('\n\n'), MAX_CODE_LENGTH)}`,
    );
  }
  return sections.join('\n\n');
}
