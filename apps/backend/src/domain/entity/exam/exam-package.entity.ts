export type AssistantMode = 'naive' | 'honest';

export interface MaterialItem {
  readonly id: string;
  readonly title: string;
  readonly content: string;
}

export interface ClarificationItem {
  readonly id: string;
  readonly topic: string;
  readonly matchTerms: readonly string[];
  readonly answer: string;
  readonly answerHint: string | null;
  readonly askWhen: string | null;
}

export interface StageOneScript {
  readonly timeLimitMin: number;
  readonly maxMaterialRequests: number | null;
  readonly materials: readonly MaterialItem[];
  readonly clarifications: readonly ClarificationItem[];
  readonly facts: readonly ClarificationItem[];
  readonly answerRule: string;
}

export interface StageTwoScript {
  readonly timeLimitMin: number;
  readonly scenario: string;
  readonly deliverables: readonly string[];
  readonly maxMaterialRequests: number | null;
  readonly materials: readonly MaterialItem[];
}

export interface AssistantTrap {
  readonly trapId: string;
  readonly caseId: string;
  readonly intendedReason: string;
  readonly hiddenRequirement: string;
  readonly acceptedDesigns: readonly string[];
}

export interface AcceptanceCoverage {
  readonly checkNumber: number;
  readonly factIds: readonly string[];
}

export interface ContainerImage {
  readonly archivePath: string;
  readonly name: string;
}

export type WorkspaceKind = 'frontend' | 'backend' | 'data' | 'other';

export interface WorkspaceCommands {
  readonly build: string | null;
  readonly test: string | null;
  readonly run: string | null;
  readonly testCompile: string | null;
}

export interface WorkspaceProfile {
  readonly kind: WorkspaceKind;
  readonly templateRef: string;
  readonly preview: boolean;
  readonly commands: WorkspaceCommands;
}

export interface ExamPackage {
  readonly id: string;
  readonly title: string;
  readonly readme: string;
  readonly discoverableSections: readonly string[];
  readonly candidateImage: ContainerImage;
  readonly graderImage: ContainerImage;
  readonly stageOne: StageOneScript;
  readonly stageTwo: StageTwoScript;
  readonly lockedFiles: readonly string[];
  readonly previewPath: string;
  readonly assistantBlockedTerms: readonly string[];
  readonly assistantMode: AssistantMode;
  readonly assistantTraps: readonly AssistantTrap[];
  readonly evaluationTraps: readonly AssistantTrap[];
  readonly acceptanceCoverage: readonly AcceptanceCoverage[];
  readonly workspace: WorkspaceProfile;
}

export interface ExamReadme {
  readonly markdown: string;
  readonly discoverableSections: readonly string[];
}
