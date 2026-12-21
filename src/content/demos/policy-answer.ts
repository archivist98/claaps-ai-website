/**
 * The scripted policy-answer example (homepage and the policy answer
 * assistant's page). Fictional handbook, no model is called. The supported
 * answer must stay grounded in §2; an opened item has no supporting clause and
 * ends with a hand-over to a person. Changing these words changes the example's
 * meaning: keep the tests in tests/unit/demos.test.ts in step.
 */

export type PolicyQuestionId = 'unopened' | 'opened';

export const policySource = {
  title: 'Returns handbook',
  note: 'fictional',
} as const;

export const policyQuestions: { id: PolicyQuestionId; text: string }[] = [
  { id: 'unopened', text: 'Can I return an unopened item ten days after delivery?' },
  { id: 'opened', text: 'What if I opened it?' },
];

export interface PolicyClause {
  id: 'delivery' | 'returns' | 'refunds';
  ref: string;
  title: string;
  text: string;
}

export const policyClauses: PolicyClause[] = [
  {
    id: 'delivery',
    ref: '§1',
    title: 'Delivery',
    text: 'Orders are dispatched within two working days of payment.',
  },
  {
    id: 'returns',
    ref: '§2',
    title: 'Returns',
    text: 'Unopened items may be returned within 14 days of delivery.',
  },
  {
    id: 'refunds',
    ref: '§3',
    title: 'Refunds',
    text: 'Refunds go to the original payment method once a return arrives.',
  },
];

/** The clause both questions are checked against. */
export const checkedClauseId: PolicyClause['id'] = 'returns';

export const policyAnswers = {
  unopened: {
    outcome: 'supported',
    answer: 'Yes. Unopened items qualify within 14 days of delivery.',
    reason: 'Ten days is inside the 14-day window in §2.',
    source: 'Source: Returns §2',
  },
  opened: {
    outcome: 'handover',
    answer: 'This clause only covers unopened items.',
    reason: 'The handbook doesn’t say what happens to opened items, so the assistant won’t guess.',
    flag: 'Checked: covers unopened items only',
    handoverAction: 'Hand over to a person',
    handoverHide: 'Hide the handover',
    handoverTitle: 'Passed to the returns team',
    handoverDetail:
      'They receive the question, the clause that was checked and why no answer was given.',
    handoverNote: 'Illustration only: nothing is sent.',
  },
} as const;
