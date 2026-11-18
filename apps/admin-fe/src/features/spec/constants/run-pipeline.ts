export interface PipelineNode {
  key: string;
  label: string;
}

export interface PipelinePhase {
  no: string;
  name: string;
  nodes: PipelineNode[];
  llmFrom?: string;
}

export const RUN_PHASES: readonly PipelinePhase[] = [
  { no: '①', name: '공고 프로필', nodes: [{ key: 'posting_profile', label: '공고 역량 조회' }] },
  {
    no: '②',
    name: '입력·가명화·주장',
    llmFrom: 'extract_claims',
    nodes: [
      { key: 'ingest', label: '문서 읽기' },
      { key: 'pseudonymize', label: '가명화' },
      { key: 'extract_claims', label: '주장 뽑기' },
      { key: 'assign_roles', label: '역할 판정' },
    ],
  },
  {
    no: '③',
    name: '근거',
    nodes: [
      { key: 'retrieve_t1', label: '역량 카드 찾기' },
      { key: 'evidence', label: 'NCS·ESCO 근거' },
    ],
  },
  {
    no: '④',
    name: '대조·명세·승인',
    nodes: [
      { key: 'verify_overlap', label: '공고 역량 확인' },
      { key: 'compare', label: '대조' },
      { key: 'draft_spec', label: '명세 초안' },
      { key: 'approval', label: '승인' },
      { key: 'finalize', label: '확정' },
    ],
  },
];

export const NODE_ALIAS: Readonly<Record<string, string>> = { retrieve_t2: 'retrieve_t1' };

export const NODE_ORDER: readonly string[] = RUN_PHASES.flatMap((phase) => phase.nodes.map((node) => node.key));
