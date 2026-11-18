import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession, LastCheckRecord } from '#domain/entity/exam/exam-session.entity.js';
import type { ClarificationItem } from '#domain/entity/exam/exam-package.entity.js';
import { facilitatorItems, lockedReadmeItems, referenceableItemIds } from '#domain/model/exam/facilitator-answer.js';
import {
  acceptanceUnits,
  type DiscoverableSection,
  parseProblemDocument,
  type ProblemDocument,
  type ProblemUnit,
  type VisibleSection,
} from '#domain/model/exam/problem-document.js';
import { receivedFactIds } from '#domain/model/exam/problem-hints.js';
import { publicSpecItems } from '#domain/model/exam/public-spec-items.js';
import { isPublicCheckReport, maskPublicCheckReport } from '#domain/model/exam/public-check-mask.js';
import { normalizeHeading } from '#domain/model/exam/readme-outline.js';
import type { PublicCheckReport, PublicCheckReportView } from '#domain/model/exam/test-report.js';

export interface RevealedUnitView {
  readonly id: string;
  readonly markdown: string;
  readonly revealedAt: string;
}

export interface DiscoverableSectionView {
  readonly section: string;
  readonly total: number;
  readonly revealed: readonly RevealedUnitView[];
}

export interface ProblemView {
  readonly intro: string;
  readonly visibleSections: readonly VisibleSection[];
  readonly discoverable: readonly DiscoverableSectionView[];
}

export function problemDocumentOf(exam: ExamPackage): ProblemDocument {
  return parseProblemDocument(exam.readme, exam.discoverableSections);
}

export function discoverableItemsOf(exam: ExamPackage): ClarificationItem[] {
  return [...facilitatorItems(exam.stageOne), ...lockedReadmeItems(problemDocumentOf(exam))];
}

export function answerableItemsOf(exam: ExamPackage): ClarificationItem[] {
  return [...discoverableItemsOf(exam), ...publicSpecItems(problemDocumentOf(exam).visibleSections)];
}

export function blockedItemIdsOf(exam: ExamPackage): string[] {
  return referenceableItemIds(exam.stageOne, problemDocumentOf(exam));
}

const REQUIREMENT_SECTION = '요구 사항';

interface FactUnit {
  readonly factId: string;
  readonly unit: ProblemUnit;
}

function factUnits(exam: ExamPackage, document: ProblemDocument): FactUnit[] {
  const target = normalizeHeading(REQUIREMENT_SECTION);
  if (document.discoverable.some((section) => normalizeHeading(section.title) === target)) {
    return [];
  }
  return exam.stageOne.facts.map((fact, index) => ({
    factId: fact.id,
    unit: { id: `req-${String(index + 1)}`, section: REQUIREMENT_SECTION, title: fact.topic, markdown: fact.answer },
  }));
}

export function discoverableSectionsOf(exam: ExamPackage): readonly DiscoverableSection[] {
  const document = problemDocumentOf(exam);
  const units = factUnits(exam, document).map((item) => item.unit);
  return units.length === 0 ? document.discoverable : [{ title: REQUIREMENT_SECTION, units }, ...document.discoverable];
}

export function lockableUnitIdsOf(exam: ExamPackage, answeredIds: readonly string[]): string[] {
  const byFact = new Map(factUnits(exam, problemDocumentOf(exam)).map((item) => [item.factId, item.unit.id]));
  const lockable = new Set(discoverableSectionsOf(exam).flatMap((section) => section.units.map((unit) => unit.id)));
  return [...new Set(answeredIds.map((id) => byFact.get(id) ?? id).filter((id) => lockable.has(id)))];
}

function revealedAtById(session: ExamSession): Map<string, string> {
  return new Map(session.revealedUnits.map((record) => [record.unitId, record.revealedAt]));
}

export function toProblemView(exam: ExamPackage, session: ExamSession): ProblemView {
  const document = problemDocumentOf(exam);
  const revealed = revealedAtById(session);
  return {
    intro: document.intro,
    visibleSections: document.visibleSections,
    discoverable: discoverableSectionsOf(exam).map((section) => ({
      section: section.title,
      total: section.units.length,
      revealed: section.units.flatMap((unit) => {
        const revealedAt = revealed.get(unit.id);
        return revealedAt === undefined ? [] : [{ id: unit.id, markdown: unit.markdown, revealedAt }];
      }),
    })),
  };
}

export function knownProblemMarkdown(problem: ProblemView): string {
  const discovered = problem.discoverable
    .filter((section) => section.revealed.length > 0)
    .map(
      (section) =>
        `## ${section.section} (지원자가 알아낸 것만)\n\n${section.revealed.map((unit) => unit.markdown).join('\n\n')}`,
    );
  return [problem.intro, ...discovered, ...problem.visibleSections.map((section) => section.markdown)]
    .filter((part) => part !== '')
    .join('\n\n');
}

export function maskReport(report: PublicCheckReport, exam: ExamPackage, session: ExamSession): PublicCheckReportView {
  return maskPublicCheckReport(report, {
    acceptance: acceptanceUnits(problemDocumentOf(exam)),
    revealedUnitIds: new Set(session.revealedUnits.map((record) => record.unitId)),
    coverage: exam.acceptanceCoverage,
    receivedFactIds: receivedFactIds(session, exam.stageOne.facts),
  });
}

export function maskLastCheck(exam: ExamPackage, session: ExamSession): LastCheckRecord | null {
  const check = session.lastCheck;
  if (check === null || !isPublicCheckReport(check.report)) {
    return check;
  }
  return { ...check, report: maskReport(check.report, exam, session) };
}
