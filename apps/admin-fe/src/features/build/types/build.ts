import type { components } from '@/shared/types/task-api.gen';

type Schemas = components['schemas'];

export type BuildSummary = Schemas['BuildSummary'];
export type BuildDetail = Schemas['BuildDetail'];
export type BuildStatus = Schemas['BuildApprovalView']['status'];
export type StageMark = Schemas['StageMark'];
export type VerifySummary = Schemas['VerifySummary'];
export type FlagView = Schemas['FlagView'];
export type FlagVerdict = NonNullable<FlagView['verdict']>;
export type BuildCases = Schemas['BuildCasesView'];
export type CaseView = Schemas['CaseView'];
export type CaseResult = Schemas['CaseResult'];
export type AcceptanceView = Schemas['AcceptanceView'];
export type DesignView = Schemas['DesignView'];
export type ArtifactView = Schemas['ArtifactView'];
export type ArtifactRole = ArtifactView['role'];
export type Delivery = Schemas['Delivery'];
export type DeliveryTarget = Schemas['DeliveryTarget'];
export type ReadmeView = Schemas['ReadmeView'];
export type FacilitatorView = Schemas['FacilitatorView'];
export type FacilitatorStage1 = Schemas['Stage1'];
export type FacilitatorStage2 = Schemas['Stage2'];
export type MaterialSet = Schemas['MaterialSet'];
export type ClarificationAnswer = Schemas['Answer'];
export type FactAnswer = Schemas['FactAnswer'];
export type BuildApprovalView = Schemas['BuildApprovalView'];
export type BuildApprovalDecision = Schemas['BuildApprovalDecision'];
export type ReviewDecision = Schemas['ReviewDecision'];
export type BuildRequestOut = Schemas['BuildRequestOut'];

export interface BuildTaskRef {
  commonId: string;
  title: string;
}

export type BuildCasesResult =
  { kind: 'ok'; cases: BuildCases } | { kind: 'not_available'; status: string } | { kind: 'error'; message: string };

export interface BuildPage {
  build: BuildDetail;
  cases: BuildCasesResult;
  artifacts: ArtifactView[];
  deliveries: Delivery[];
  targets: DeliveryTarget[];
  loadedAt: number;
}
