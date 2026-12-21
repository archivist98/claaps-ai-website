import type { SolutionRecord } from '@/types/solution';

export const documentIntakeReview: SolutionRecord = {
  slug: 'document-intake-review',
  name: 'Document intake and review',
  visibility: 'public',
  kind: 'example',
  featured: true,
  order: 4,
  audience: 'Operations and back-office teams that process invoices, forms and contracts',
  problem: 'Staff re-key details from documents into other systems by hand.',
  summary:
    'Reads incoming documents, extracts the fields you need and sends anything uncertain to a person to check.',
  problemDetail: [
    'Invoices, application forms and contracts arrive as PDFs, scans and email attachments in many layouts. Staff read each one and type the details into another system.',
    'Re-keying is slow and error-prone, and documents that need real attention get the same time as routine ones.',
  ],
  solution: [
    'The service reads each document, identifies its type and extracts the fields your process needs, such as supplier, amounts, dates and terms. Each field carries a confidence level and a link to where it was found.',
    'Fields below your confidence threshold, or that break a rule, go to a reviewer. Everything else passes to the next system.',
  ],
  categories: ['generative-ai', 'automation'],
  teams: ['finance-operations'],
  features: [
    {
      title: 'Many layouts, one output',
      detail: 'Documents from different senders produce the same structured fields.',
    },
    {
      title: 'Every field traceable',
      detail: 'Each extracted value links back to where it appears in the document.',
    },
    {
      title: 'Review only what needs it',
      detail: 'Uncertain or rule-breaking fields are queued for a person; the rest flow through.',
    },
    {
      title: 'Checked against your records',
      detail: 'Values are compared with purchase orders, expected ranges or reference data.',
    },
    {
      title: 'Feeds existing systems',
      detail:
        'Results go to your finance, case-management or records system in the format it expects.',
    },
  ],
  workflow: [
    { title: 'Receive', detail: 'Documents arrive from email, upload or a scanning service.' },
    {
      title: 'Extract',
      detail:
        'The document type is identified and the required fields are extracted with confidence levels.',
    },
    { title: 'Check', detail: 'Fields are checked against your rules and reference data.' },
    {
      title: 'Review or pass on',
      detail: 'Exceptions go to a reviewer; confirmed results go to the next system.',
    },
  ],
  handover: [
    'A field’s confidence falls below the threshold.',
    'A value conflicts with a purchase order or reference record.',
    'The document type isn’t recognised.',
  ],
  limits: [
    'Poor scans and handwriting reduce accuracy, so we test with a sample of your real documents.',
    'New document types need examples before they are handled reliably.',
    'It extracts and checks; approval decisions stay with your team.',
  ],
  demoAsks: [
    'Bring a batch of your own documents in different layouts.',
    'Show how an uncertain field is reviewed.',
    'See the output in the format your system expects.',
  ],
  buildingBlocks: [
    'Optical character recognition',
    'Layout-aware extraction models',
    'Validation rules',
    'Review queue',
    'System integration',
  ],
  visual: {
    image: 'solution-document-intake',
    description:
      'Example screen: an invoice with extracted fields, two confirmed and one marked for a person to review.',
  },
};
