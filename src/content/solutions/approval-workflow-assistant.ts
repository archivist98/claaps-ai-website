import type { SolutionRecord } from '@/types/solution';

export const approvalWorkflowAssistant: SolutionRecord = {
  slug: 'approval-workflow-assistant',
  name: 'Approval workflow assistant',
  visibility: 'public',
  kind: 'example',
  featured: true,
  order: 3,
  audience: 'Finance, procurement and operations teams that approve requests',
  problem: 'Requests stall in inboxes waiting for the right approver.',
  summary:
    'Checks each request against your rules, sends it to the right approver and keeps a record of every step.',
  problemDetail: [
    'Purchase requests, expense claims and access requests arrive through email and forms with details missing. Someone has to check them, work out who should approve and chase replies.',
    'Simple decisions wait for days, and it is hard to see where a request is or why it was approved.',
  ],
  solution: [
    'The assistant reads each request, checks for missing information and compares it with your approval rules, such as spending limits and approved suppliers. It prepares the request for the right approver with the relevant rule shown.',
    'Approvers decide. The assistant handles the preparation, routing, reminders and record keeping.',
  ],
  categories: ['automation', 'generative-ai'],
  teams: ['finance-operations'],
  features: [
    {
      title: 'Complete requests first time',
      detail: 'Missing details are requested from the submitter before an approver sees anything.',
    },
    {
      title: 'Rules applied consistently',
      detail: 'Spending limits and policy checks are applied the same way to every request.',
    },
    {
      title: 'The right approver',
      detail:
        'Requests go to the approver your rules specify, including delegates when someone is away.',
    },
    {
      title: 'Decision-ready summaries',
      detail: 'Approvers see the request, the rule that applies and anything unusual.',
    },
    {
      title: 'Reminders without chasing',
      detail: 'Pending approvals trigger reminders and escalate after the time you set.',
    },
    {
      title: 'A full audit trail',
      detail: 'Every check, decision and change is recorded with who made it and when.',
    },
  ],
  workflow: [
    {
      title: 'Request received',
      detail: 'A request arrives from a form, an email or an existing system.',
    },
    {
      title: 'Check',
      detail: 'Details are extracted and compared with your rules; gaps go back to the submitter.',
    },
    {
      title: 'Route',
      detail: 'The request goes to the approver the rules require, with a summary.',
    },
    {
      title: 'Decide and record',
      detail: 'The approver decides, and the decision and its reasons are recorded.',
    },
  ],
  handover: [
    'Every approval decision is made by a person.',
    'Requests outside the rules, such as an unfamiliar supplier, are flagged for review.',
    'Conflicting or unclear rules are referred to the process owner.',
  ],
  limits: [
    'It applies the rules you define; it does not judge whether a request is a good idea.',
    'Approval rules need an owner who keeps them current.',
    'Connecting to finance or HR systems depends on the interfaces they provide.',
  ],
  demoAsks: [
    'Use one of your own approval policies as the rule set.',
    'Submit an incomplete request and an out-of-policy request.',
    'Review the audit trail for a completed request.',
  ],
  buildingBlocks: [
    'Document and email extraction',
    'Rules engine',
    'Workflow orchestration',
    'Large language model for summaries',
    'Finance or HR system integration',
  ],
  visual: {
    image: 'solution-approval-routing',
    description:
      'Example screen: a subscription above the line manager’s limit, routed for two approvals.',
  },
  demo: {
    kind: 'route',
    title: 'Send three requests through the same rules',
    inputLabel: 'The request',
    scenarios: [
      {
        id: 'standard',
        label: 'Laptop for a new starter',
        input: {
          heading: 'Request',
          body: 'Standard laptop for a team member who starts next month. Budget code supplied.',
        },
        checks: [
          { label: 'Details', value: 'Complete', status: 'pass' },
          { label: 'Policy', value: 'On the standard equipment list', status: 'pass' },
          { label: 'Spending limit', value: 'Within the line manager’s limit', status: 'pass' },
        ],
        result: {
          outcome: 'automated',
          destination: 'Line manager',
          detail: 'Sent for approval with the equipment policy it matches and the budget code.',
        },
      },
      {
        id: 'over-limit',
        label: 'Subscription above the limit',
        input: {
          heading: 'Request',
          body: 'Annual subscription to a design tool for a team of twelve. Supplier quote attached.',
        },
        checks: [
          { label: 'Details', value: 'Complete', status: 'pass' },
          { label: 'Spending limit', value: 'Above the line manager’s limit', status: 'flag' },
          { label: 'Second approver', value: 'Finance, as the policy requires', status: 'info' },
        ],
        result: {
          outcome: 'automated',
          destination: 'Line manager, then finance',
          detail:
            'Two approvals are required. After the first, the request moves to finance automatically.',
        },
      },
      {
        id: 'new-supplier',
        label: 'Supplier not yet approved',
        input: {
          heading: 'Request',
          body: 'Catering for a client event from a supplier the company has not used before.',
        },
        checks: [
          { label: 'Supplier', value: 'Not on the approved list', status: 'flag' },
          { label: 'Details', value: 'Supplier registration details missing', status: 'flag' },
        ],
        result: {
          outcome: 'person',
          destination: 'Procurement review',
          detail:
            'Flagged for a procurement specialist to decide. The submitter is asked for the supplier’s details at the same time.',
        },
      },
    ],
  },
};
