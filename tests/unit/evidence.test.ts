import { reviewPlaceholders as publicBuildPlaceholders } from '@review-placeholders';
import { describe, expect, it } from 'vitest';
import { reviewPlaceholders } from '@/content/case-studies/review-placeholders';
import {
  caseStudyRecords as liveCaseStudies,
  industryRecords as liveIndustries,
} from '@/content/evidence/records';
import { selectApprovedCaseStudies, selectApprovedIndustries } from '@/lib/evidence';
import { caseStudyRecords, fixtureD, industryRecords } from '../fixtures/evidence';

describe('case study gating', () => {
  it('publishes only approved studies with a named client and a recorded approval', () => {
    expect(selectApprovedCaseStudies(caseStudyRecords).map((study) => study.title)).toEqual([
      'Approved fixture study',
    ]);
  });

  it('refuses two studies with the same address', () => {
    expect(() => selectApprovedCaseStudies([fixtureD, { ...fixtureD }])).toThrow(/slug/);
  });

  it('has no live case study or industry approved yet', () => {
    expect(selectApprovedCaseStudies(liveCaseStudies)).toEqual([]);
    expect(selectApprovedIndustries(liveIndustries, [])).toEqual([]);
  });
});

describe('industry gating', () => {
  it('publishes approved industries and drops links to solutions that are not public', () => {
    const published = selectApprovedIndustries(industryRecords, ['policy-finder', 'call-routing']);
    expect(published.map((item) => [item.name, item.solutionSlugs])).toEqual([
      ['Fixture industry', ['policy-finder']],
    ]);
  });
});

describe('review placeholders', () => {
  it('are empty in the normal build', () => {
    expect(publicBuildPlaceholders).toEqual([]);
  });

  it('hold only a working name and an approval-pending status', () => {
    expect(reviewPlaceholders.length).toBeGreaterThan(0);
    for (const item of reviewPlaceholders) {
      expect(Object.keys(item).sort()).toEqual(['id', 'name', 'status']);
      expect(item.status).toMatch(/approval pending/i);
    }
  });
});
