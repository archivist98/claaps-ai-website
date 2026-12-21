/**
 * Technology categories, not vendors. Listing a category implies no
 * partnership; specific products are chosen per project.
 */

export interface TechnologyGroup {
  name: string;
  items: string[];
}

export const technologyGroups: TechnologyGroup[] = [
  {
    name: 'Language models',
    items: [
      'Hosted large language models',
      'Privately deployed open-weight models',
      'Embedding models for search',
    ],
  },
  {
    name: 'Search and retrieval',
    items: [
      'Document parsing and text recognition',
      'Keyword and vector search',
      'Citation and answer checks',
    ],
  },
  {
    name: 'Voice',
    items: ['Speech-to-text', 'Text-to-speech', 'Telephony integration'],
  },
  {
    name: 'Automation',
    items: ['Workflow orchestration', 'APIs and event queues', 'Rules engines'],
  },
  {
    name: 'Data and prediction',
    items: ['Data pipelines', 'Time-series forecasting', 'Classical machine learning'],
  },
  {
    name: 'Operations',
    items: ['Evaluation suites', 'Monitoring and audit logs', 'Cloud or on-premises deployment'],
  },
];
