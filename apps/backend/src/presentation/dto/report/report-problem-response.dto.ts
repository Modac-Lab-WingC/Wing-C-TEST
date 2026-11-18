import type { ReportProblemView } from '#application/service/report/report-problem.service.js';

export interface ProblemSectionResponse {
  title: string;
  markdown: string;
}

export interface ProblemUnitResponse {
  id: string;
  markdown: string;
}

export interface ReportProblemResponse {
  examId: string;
  title: string;
  posting: { company: string; positionName: string; competencies: Array<{ label: string; primary: boolean }> } | null;
  intro: string;
  visibleSections: ProblemSectionResponse[];
  discoverableSections: Array<{ title: string; units: ProblemUnitResponse[] }>;
  stageOneMinutes: number;
  stageTwo: {
    minutes: number;
    scenario: string;
    deliverables: string[];
    materials: Array<{ id: string; title: string }>;
  };
  traps: Array<{ trapId: string; hiddenRequirement: string; acceptedDesigns: string[] }>;
}

export function toReportProblemResponse(view: ReportProblemView): ReportProblemResponse {
  const { posting, document, stageTwo } = view;
  return {
    examId: view.examId,
    title: view.title,
    posting:
      posting === null
        ? null
        : {
            company: posting.company,
            positionName: posting.positionName,
            competencies: posting.competencies.map((item) => ({ ...item })),
          },
    intro: document.intro,
    visibleSections: document.visibleSections.map(({ title, markdown }) => ({ title, markdown })),
    discoverableSections: document.discoverable.map((section) => ({
      title: section.title,
      units: section.units.map(({ id, markdown }) => ({ id, markdown })),
    })),
    stageOneMinutes: view.stageOneMinutes,
    stageTwo: {
      minutes: stageTwo.timeLimitMin,
      scenario: stageTwo.scenario,
      deliverables: [...stageTwo.deliverables],
      materials: stageTwo.materials.map(({ id, title }) => ({ id, title })),
    },
    traps: view.traps.map((trap) => ({
      trapId: trap.trapId,
      hiddenRequirement: trap.hiddenRequirement,
      acceptedDesigns: [...trap.acceptedDesigns],
    })),
  };
}
