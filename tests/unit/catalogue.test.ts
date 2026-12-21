import { describe, expect, it } from 'vitest';
import { solutionRecords as liveRecords } from '@/content/solutions';
import {
  ContentError,
  selectPublic,
  toSummary,
  usedCategories,
  validateSolutions,
} from '@/lib/catalogue';
import type { SolutionRecord } from '@/types/solution';
import { fixture, fixtureA, fixtureB, fixtureC, solutionRecords } from '../fixtures/solutions';

const slugs = (records: readonly Pick<SolutionRecord, 'slug'>[]) =>
  records.map((record) => record.slug);

describe('selectPublic', () => {
  it('keeps public records in catalogue order and drops withheld ones', () => {
    expect(slugs(selectPublic(solutionRecords))).toEqual(['policy-finder', 'call-routing']);
  });

  it('publishes a record added through content alone, without optional proof or demo', () => {
    const added = fixture({
      slug: 'supplier-onboarding-checks',
      name: 'Supplier onboarding and contract renewal checking assistant for regional operations teams',
      visibility: 'public',
      order: 0,
      problem: 'New suppliers wait while forms are checked by hand.',
      summary: 'Checks supplier forms and renewal dates, and flags gaps for a person.',
      categories: ['generative-ai', 'automation'],
      visual: {
        image: 'solution-document-intake',
        description: 'Test illustration: fields read from a form.',
      },
    });
    expect(added.evidence).toBeUndefined();
    expect(added.demo).toBeUndefined();
    expect(slugs(selectPublic([...solutionRecords, added]))).toEqual([
      'supplier-onboarding-checks',
      'policy-finder',
      'call-routing',
    ]);
  });
});

describe('validateSolutions', () => {
  it('rejects a duplicate slug', () => {
    const duplicate = { ...fixtureB, slug: fixtureA.slug };
    expect(() => validateSolutions([fixtureA, duplicate])).toThrow(ContentError);
    expect(() => validateSolutions([fixtureA, duplicate])).toThrow(
      /Duplicate slug "policy-finder"/,
    );
  });

  it('rejects a duplicate slug even when one of the records is withheld', () => {
    expect(() => validateSolutions([fixtureA, { ...fixtureC, slug: fixtureA.slug }])).toThrow(
      /Duplicate slug/,
    );
  });

  it('rejects slugs that are not lowercase words joined by hyphens', () => {
    expect(() => validateSolutions([{ ...fixtureA, slug: 'Policy Finder' }])).toThrow(
      /lowercase words/,
    );
  });

  it('rejects unknown capability categories', () => {
    const record = { ...fixtureA, categories: ['telepathy'] } as unknown as SolutionRecord;
    expect(() => validateSolutions([record])).toThrow(/unknown category "telepathy"/);
  });

  it('rejects records missing required content', () => {
    expect(() => validateSolutions([{ ...fixtureA, summary: '  ' }])).toThrow(/missing "summary"/);
    expect(() =>
      validateSolutions([{ ...fixtureA, features: fixtureA.features.slice(0, 2) }]),
    ).toThrow(/needs 4–8 features/);
  });

  it('rejects evidence that has no source or approver', () => {
    const record = {
      ...fixtureA,
      evidence: [{ value: '30%', label: 'Faster answers', source: '', approvedBy: '' }],
    };
    expect(() => validateSolutions([record])).toThrow(/needs a source and an approver/);
  });

  it('accepts the live catalogue, which has at least three visible examples', () => {
    expect(() => validateSolutions(liveRecords)).not.toThrow();
    expect(selectPublic(liveRecords).length).toBeGreaterThanOrEqual(3);
  });
});

describe('toSummary', () => {
  it('passes client components only the fields they need', () => {
    expect(Object.keys(toSummary(fixtureA)).sort()).toEqual(
      ['audience', 'categories', 'kind', 'name', 'problem', 'slug', 'summary', 'visual'].sort(),
    );
  });
});

describe('usedCategories', () => {
  it('lists capabilities with a public solution, in canonical order', () => {
    expect(usedCategories(selectPublic(solutionRecords))).toEqual([
      'voice-ai',
      'chatbots',
      'knowledge-search',
      'automation',
    ]);
  });
});
