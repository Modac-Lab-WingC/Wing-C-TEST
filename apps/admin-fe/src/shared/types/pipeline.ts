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

export type PipelineNodeState = 'wait' | 'done' | 'active' | 'failed';
