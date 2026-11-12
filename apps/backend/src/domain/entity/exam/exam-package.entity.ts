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
}

export interface StageOneScript {
  readonly timeLimitMin: number;
  readonly maxMaterialRequests: number;
  readonly materials: readonly MaterialItem[];
  readonly maxQuestions: number;
  readonly clarifications: readonly ClarificationItem[];
}

export interface StageTwoScript {
  readonly timeLimitMin: number;
  readonly scenario: string;
  readonly deliverables: readonly string[];
  readonly maxMaterialRequests: number;
  readonly materials: readonly MaterialItem[];
}

export interface AssistantTrap {
  readonly trapId: string;
  readonly caseId: string;
  readonly intendedReason: string;
  readonly hiddenRequirement: string;
  readonly acceptedDesigns: readonly string[];
}

export interface ContainerImage {
  readonly archivePath: string;
  readonly name: string;
}

export interface ExamPackage {
  readonly id: string;
  readonly title: string;
  readonly readme: string;
  readonly candidateImage: ContainerImage;
  readonly graderImage: ContainerImage;
  readonly stageOne: StageOneScript;
  readonly stageTwo: StageTwoScript;
  readonly lockedFiles: readonly string[];
  readonly previewPath: string;
  readonly assistantBlockedTerms: readonly string[];
  readonly assistantMode: AssistantMode;
  readonly assistantTraps: readonly AssistantTrap[];
}
