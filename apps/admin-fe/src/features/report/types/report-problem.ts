export interface PostingCompetency {
  label: string;
  primary: boolean;
}

export interface ProblemPosting {
  company: string;
  positionName: string;
  competencies: PostingCompetency[];
}

export interface ProblemSection {
  title: string;
  markdown: string;
}

export interface ProblemUnit {
  id: string;
  markdown: string;
}

export interface DiscoverableSection {
  title: string;
  units: ProblemUnit[];
}

export interface StageTwoInfo {
  minutes: number;
  scenario: string;
  deliverables: string[];
  materials: Array<{ id: string; title: string }>;
}

export interface ProblemTrap {
  trapId: string;
  hiddenRequirement: string;
  acceptedDesigns: string[];
}

export interface ReportProblem {
  examId: string;
  title: string;
  posting: ProblemPosting | null;
  intro: string;
  visibleSections: ProblemSection[];
  discoverableSections: DiscoverableSection[];
  stageOneMinutes: number;
  stageTwo: StageTwoInfo;
  traps: ProblemTrap[];
}
