import type { SolutionRecord } from '@/types/solution';

export const policyAnswerAssistant: SolutionRecord = {
  slug: 'policy-answer-assistant',
  name: 'Policy answer assistant',
  visibility: 'public',
  kind: 'example',
  featured: true,
  order: 1,
  audience: 'Service desks, contact centres and HR teams that answer policy questions',
  problem: 'Staff search long policy documents while a customer waits.',
  summary:
    'Finds the clause that answers a policy question, shows it, and hands over when the policy doesn’t cover the case.',
  problemDetail: [
    'Policies live in handbooks, intranet pages and PDFs that change several times a year. When a customer asks a specific question, staff search several documents, read long sections and sometimes give different answers to the same question.',
    'The cost shows up as longer calls, inconsistent answers and escalations that only happen because nobody could find the right paragraph quickly.',
  ],
  solution: [
    'The assistant searches your approved policy documents, finds the passage that applies and writes a short answer that quotes it. Staff see the answer and the source side by side, so they can check it before replying.',
    'When no passage supports an answer, the assistant says so and hands the question to a person with the passages it checked, rather than guessing.',
  ],
  categories: ['knowledge-search', 'chatbots'],
  teams: ['customer-service', 'people'],
  features: [
    {
      title: 'Answers that cite the clause',
      detail:
        'Every answer links to the passage it relies on, with the relevant sentence highlighted.',
    },
    {
      title: 'Says when the policy is silent',
      detail:
        'If no passage supports an answer, the assistant reports that instead of composing one.',
    },
    {
      title: 'Handover with context',
      detail:
        'Escalations reach a person with the question, the passages checked and why no answer was given.',
    },
    {
      title: 'Approved sources only',
      detail:
        'It searches the documents you approve, so drafts and superseded versions stay out of answers.',
    },
    {
      title: 'Current when policies change',
      detail: 'Replacing a document updates future answers without retraining a model.',
    },
    {
      title: 'Where staff already work',
      detail: 'Available in an intranet page, a support-desk sidebar or a chat channel.',
    },
  ],
  workflow: [
    { title: 'Question', detail: 'A staff member or customer asks a question in plain language.' },
    {
      title: 'Search',
      detail:
        'The assistant searches the approved policies and ranks the passages that could answer it.',
    },
    {
      title: 'Answer with source',
      detail:
        'It writes a short answer from the best passage and shows that passage with the clause highlighted.',
    },
    {
      title: 'Handover',
      detail:
        'If no passage supports an answer, the question goes to a person with the passages it checked.',
    },
  ],
  handover: [
    'No passage in the approved sources supports an answer.',
    'The question involves an exception, a complaint or a decision about money owed.',
    'The person asking requests a human.',
  ],
  limits: [
    'It answers only from the documents you approve; it does not know policies that are not written down.',
    'Answers are only as current as the source documents, so each document needs an owner.',
    'Scanned documents need their text extraction checked before they are added.',
  ],
  demoAsks: [
    'Run it on a section of your own handbook.',
    'Ask a question the handbook doesn’t answer and watch the handover.',
    'See how replacing a document changes the next answer.',
  ],
  buildingBlocks: [
    'Document parsing and text extraction',
    'Keyword and vector search',
    'Large language model for answer drafting',
    'Citation and answer-checking rules',
    'Chat or support-desk integration',
  ],
  visual: {
    image: 'solution-policy-answer',
    description:
      'Example screen: a question about returning an unopened item, answered from §2 of a fictional returns handbook.',
  },
  demo: { kind: 'answer-trace' },
};
