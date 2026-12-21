import type { CaseStudy, Industry } from '@/types/case-study';

/**
 * Evidence fixtures for the isolated build. D is approved and must be shown;
 * E claims approval but has none recorded, and F is approved but anonymous:
 * neither may appear anywhere in the built site. The industry G is approved
 * and lists one public and one withheld solution; only the public one may show.
 */
const study = (fields: Partial<CaseStudy> & Pick<CaseStudy, 'slug' | 'title' | 'kind'>) =>
  ({
    problem: 'Fixture problem statement.',
    approach: ['Fixture approach step one.', 'Fixture approach step two.'],
    result: { heading: 'Fixture result', points: ['Fixture result point.'] },
    ...fields,
  }) satisfies CaseStudy;

export const fixtureD = study({
  slug: 'fixture-approved-study',
  title: 'Approved fixture study',
  kind: 'approved',
  client: 'Fixture Client One',
  deliveredSolution: 'Fixture policy lookup',
  technologies: ['Fixture retrieval'],
  solutionSlug: 'policy-finder',
  approval: { approvedBy: 'Fixture approver', date: '2026-12-01' },
});

export const fixtureE = study({
  slug: 'fixture-unapproved-study',
  title: 'Unapproved fixture study',
  kind: 'approved',
  client: 'Fixture Client Two',
  technologies: ['Must never be published'],
});

export const fixtureF = study({
  slug: 'fixture-anonymous-study',
  title: 'Anonymous fixture study',
  kind: 'approved',
  approval: { approvedBy: 'Fixture approver', date: '2026-12-01' },
});

export const fixtureG: Industry = {
  slug: 'fixture-industry',
  name: 'Fixture industry',
  summary: 'Fixture industry summary.',
  solutionSlugs: ['policy-finder', 'policy-archive-assistant'],
  approval: { approvedBy: 'Fixture approver', date: '2026-12-01' },
};

export const fixtureH: Industry = {
  slug: 'fixture-unapproved-industry',
  name: 'Unapproved fixture industry',
  summary: 'Must never be published.',
  solutionSlugs: ['policy-finder'],
};

export const caseStudyRecords: CaseStudy[] = [fixtureD, fixtureE, fixtureF];
export const industryRecords: Industry[] = [fixtureG, fixtureH];
