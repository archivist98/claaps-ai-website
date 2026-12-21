import type { SolutionRecord } from '@/types/solution';

export const inboundCallRouting: SolutionRecord = {
  slug: 'inbound-call-routing',
  name: 'Inbound call routing',
  visibility: 'public',
  kind: 'example',
  featured: true,
  order: 2,
  audience: 'Contact centres and service teams that receive high call volumes',
  problem: 'Callers explain their issue twice because calls reach the wrong team.',
  summary:
    'Understands why someone is calling and connects them to the right team, with a written summary ready before pickup.',
  problemDetail: [
    'Menu trees ask callers to choose from options that rarely match their situation. Calls land with the wrong team, get transferred and the caller repeats the story.',
    'Each transfer adds handling time and frustration, and the reason for the call is often lost between teams.',
  ],
  solution: [
    'A voice agent answers, asks what the call is about and listens to the reply in the caller’s own words. It identifies the reason for the call, checks it against your routing rules and connects the caller to the right queue.',
    'The receiving agent sees a short summary before they pick up, so the caller doesn’t start again. Unclear or sensitive calls go straight to a person.',
  ],
  categories: ['voice-ai', 'automation'],
  teams: ['customer-service'],
  features: [
    {
      title: 'Reasons in the caller’s words',
      detail: 'Callers describe the issue naturally instead of working through a menu.',
    },
    {
      title: 'Routing rules you control',
      detail: 'Rules map call reasons to queues, and the team that owns a queue can change them.',
    },
    {
      title: 'Summary before pickup',
      detail: 'The receiving agent sees the reason, key details and the caller’s own words.',
    },
    {
      title: 'Confidence thresholds',
      detail: 'Calls the system is unsure about go to a person instead of a best guess.',
    },
    {
      title: 'Sensitive calls protected',
      detail:
        'Topics you define, such as bereavement or complaints, always reach a person directly.',
    },
    {
      title: 'Every decision logged',
      detail: 'Each routing decision is recorded with its reason so it can be reviewed.',
    },
  ],
  workflow: [
    {
      title: 'Caller speaks',
      detail: 'The agent asks how it can help and records the caller’s answer.',
    },
    {
      title: 'Transcribe',
      detail: 'Speech becomes text and key details, such as an order number, are picked out.',
    },
    {
      title: 'Classify',
      detail: 'The call reason is matched to your routing rules with a confidence score.',
    },
    {
      title: 'Route with summary',
      detail: 'The call is connected to the right queue and the agent receives a written summary.',
    },
  ],
  handover: [
    'Confidence in the call reason falls below the threshold you set.',
    'The caller asks for a person, or the topic is on your sensitive list.',
    'The call involves a complaint, a vulnerable customer or a payment dispute.',
  ],
  limits: [
    'Recognition accuracy depends on line quality, accents and vocabulary, so it is measured on your own recordings first.',
    'It routes and summarises; it does not replace the judgement of the person who takes the call.',
    'Integration depends on the interfaces your telephony platform provides.',
  ],
  demoAsks: [
    'Play recordings of your own typical calls through it.',
    'Show how an unclear call is handled.',
    'Walk through changing a routing rule.',
  ],
  buildingBlocks: [
    'Speech-to-text',
    'Call-reason classification',
    'Telephony platform integration',
    'CRM or ticketing integration',
    'Call summary generation',
  ],
  visual: {
    image: 'solution-call-routing',
    description:
      'Example screen: three calls and where each one went, including the two passed to people.',
  },
  demo: {
    kind: 'route',
    title: 'Follow a call from first words to the right team',
    inputLabel: 'What the caller says',
    scenarios: [
      {
        id: 'charged-twice',
        label: 'Charged twice',
        input: {
          heading: 'Caller',
          body: '“Hi, I think I’ve been charged twice for the order I placed last week.”',
        },
        checks: [
          { label: 'Call reason', value: 'Billing: duplicate charge', status: 'pass' },
          { label: 'Detail picked out', value: 'Order placed last week', status: 'info' },
          { label: 'Confidence', value: 'Above your threshold', status: 'pass' },
        ],
        result: {
          outcome: 'automated',
          destination: 'Billing team',
          detail:
            'The agent sees: “Customer reports a duplicate charge on last week’s order and wants the second payment refunded.”',
        },
      },
      {
        id: 'unclear',
        label: 'Unclear reason',
        input: {
          heading: 'Caller',
          body: '“Yeah, hi. It’s about the thing I spoke to someone about before.”',
        },
        checks: [
          { label: 'Call reason', value: 'Not clear from the caller’s words', status: 'flag' },
          { label: 'Confidence', value: 'Below your threshold', status: 'flag' },
        ],
        result: {
          outcome: 'person',
          destination: 'General enquiries, answered by a person',
          detail:
            'No guess is made. A person picks up, asks a clarifying question and sees that the system could not identify a reason.',
        },
      },
      {
        id: 'bereavement',
        label: 'Bereavement',
        input: {
          heading: 'Caller',
          body: '“I need to close my mother’s account. She passed away last month.”',
        },
        checks: [
          { label: 'Call reason', value: 'Account closure after a death', status: 'info' },
          { label: 'Sensitive topic', value: 'On your sensitive list', status: 'flag' },
        ],
        result: {
          outcome: 'person',
          destination: 'Specialist support team',
          detail:
            'Routed straight to a trained person. Automation does not handle the request, and the caller is not asked to repeat it.',
        },
      },
    ],
  },
};
