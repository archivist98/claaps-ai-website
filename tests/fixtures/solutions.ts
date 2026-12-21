import type { SolutionRecord } from '@/types/solution';

/**
 * Isolated catalogue records for automated checks. The normal build never
 * reads this file: `CLAAPS_CONTENT=fixtures` (npm run build:fixtures) points
 * `@content-source` here, and unit tests import it directly.
 *
 * A and B are the only visible records. C is withheld and must not appear in
 * any page, data file, search result, enquiry choice or metadata.
 */

type FixtureFields = Pick<
  SolutionRecord,
  | 'slug'
  | 'name'
  | 'visibility'
  | 'order'
  | 'problem'
  | 'summary'
  | 'categories'
  | 'visual'
  | 'teams'
>;

/** Fills the required long-form fields with neutral test text. */
export function fixture(fields: FixtureFields): SolutionRecord {
  return {
    kind: 'example',
    audience: 'Teams in the isolated test catalogue',
    problemDetail: ['Test paragraph that describes the problem.'],
    solution: ['Test paragraph that describes what the system does.'],
    features: [
      { title: 'First test feature', detail: 'Test detail for the first feature.' },
      { title: 'Second test feature', detail: 'Test detail for the second feature.' },
      { title: 'Third test feature', detail: 'Test detail for the third feature.' },
      { title: 'Fourth test feature', detail: 'Test detail for the fourth feature.' },
    ],
    workflow: [
      { title: 'Receive', detail: 'Test step one.' },
      { title: 'Check', detail: 'Test step two.' },
      { title: 'Respond', detail: 'Test step three.' },
    ],
    handover: ['A person reviews anything the test rules do not cover.'],
    limits: ['Test records describe no real system.'],
    demoAsks: ['Walk through the test record.'],
    buildingBlocks: ['Test building block'],
    ...fields,
  };
}

export const fixtureA = fixture({
  slug: 'policy-finder',
  name: 'Policy finder',
  visibility: 'public',
  order: 1,
  problem: 'Staff cannot find the right clause in long policy documents.',
  summary: 'Finds the passage that answers a question and shows where it came from.',
  categories: ['knowledge-search', 'chatbots'],
  teams: ['customer-service'],
  visual: {
    image: 'solution-policy-answer',
    description: 'Test illustration: a highlighted passage in a document.',
  },
});

export const fixtureB = fixture({
  slug: 'call-routing',
  name: 'Call routing',
  visibility: 'public',
  order: 2,
  problem: 'Callers repeat themselves because calls reach the wrong team.',
  summary: 'Understands why someone is calling and connects them to the right team.',
  categories: ['voice-ai', 'automation'],
  visual: {
    image: 'solution-call-routing',
    description: 'Test illustration: a call passed to a team.',
  },
});

export const fixtureC = fixture({
  slug: 'policy-archive-assistant',
  name: 'Policy archive assistant',
  visibility: 'withheld',
  order: 3,
  problem: 'Archived versions of a policy are hard to compare.',
  summary: 'Compares archived policy versions. Withheld: never published.',
  categories: ['knowledge-search'],
  visual: { image: 'solution-policy-answer', description: 'Withheld test illustration.' },
});

export const solutionRecords: SolutionRecord[] = [fixtureA, fixtureB, fixtureC];
