import type { IconName } from '@/components/ui/Icon';
import type { CapabilityId } from '@/types/solution';

export interface ScenarioSpec {
  prompt: string;
  icon: IconName;
  choices: [label: string, result: string, description: string][];
}

// Small, deterministic exercises. No personal records, tools or model calls.
export const capabilityScenarios: Record<CapabilityId, ScenarioSpec> = {
  'voice-ai': {
    icon: 'phone',
    prompt: 'What does the caller say?',
    choices: [
      [
        '“I need to move my visit.”',
        'Reschedule the visit',
        'Ask which day suits the caller and pass the preferred time to the booking team.',
      ],
      [
        '“I need someone today.”',
        'Check urgency first',
        'A coordinator takes the call with the original request in front of them. No appointment is promised.',
      ],
    ],
  },
  chatbots: {
    icon: 'chat',
    prompt: 'What does the shopper need?',
    choices: [
      [
        'Track an order',
        'Ask for the order reference',
        'The chat asks for one detail so the shopper can find the right delivery.',
      ],
      [
        'Parcel missing',
        'Start a delivery enquiry',
        'A support agent gets the tracking reference and the customer’s account of what happened.',
      ],
    ],
  },
  'generative-ai': {
    icon: 'pencil',
    prompt: 'Turn meeting notes into a draft',
    choices: [
      [
        'For the customer',
        'A plain-language update',
        '“Your replacement is packed. We’ll share the tracking link when the courier collects it.” A colleague checks the draft.',
      ],
      [
        'For the team',
        'A shift handover',
        '“Packed, awaiting collection. Check for a courier scan before sharing tracking.” The next shift knows what to verify.',
      ],
    ],
  },
  'knowledge-search': {
    icon: 'search',
    prompt: 'Search a sample travel guide',
    choices: [
      [
        'Rail tickets',
        'Travel guide · §4',
        'Standard rail fares need an itemised receipt. The employee can open §4 to see what to attach.',
      ],
      [
        'Seat upgrades',
        'No supporting passage',
        'The guide is silent on upgrades. Finance gets the question before anyone commits to a fare.',
      ],
    ],
  },
  automation: {
    icon: 'route',
    prompt: 'Check a supplier invoice',
    choices: [
      [
        'Order matches',
        'Ready for accounts',
        'The order number and total match. Accounts receives the invoice for its usual payment checks.',
      ],
      [
        'Different total',
        'Hold for the buyer',
        'The invoice exceeds the order by £40. The buyer gets both amounts and can resolve the difference.',
      ],
    ],
  },
  'predictive-analytics': {
    icon: 'chart',
    prompt: 'Plan the support rota',
    choices: [
      [
        'Typical Monday',
        '80–95 enquiries',
        'The usual team can handle 100. Keep the regular rota and check the first hour of arrivals.',
      ],
      [
        'Launch Monday',
        '110–140 enquiries',
        'Even the low estimate exceeds capacity. A manager can arrange extra cover before launch.',
      ],
    ],
  },
  'custom-ai': {
    icon: 'layers',
    prompt: 'Match a part to a service ticket',
    choices: [
      [
        'Model supplied',
        'One compatible seal',
        'The model number points to seal K4 in the sample parts list. A technician checks the fit before ordering.',
      ],
      [
        'Model missing',
        'Ask for the serial plate',
        'Two seals fit different revisions. A photo of the plate lets the technician resolve the match before dispatch.',
      ],
    ],
  },
};

type SolutionPreview = ScenarioSpec & { accent: string; darkAccent: string };
export const solutionScenarios: Partial<Record<string, SolutionPreview>> = {
  'policy-answer-assistant': {
    icon: 'document',
    accent: '#315E83',
    darkAccent: '#89C6FF',
    prompt: 'Can I return it ten days after delivery?',
    choices: [
      [
        'Unopened',
        'Eligible under Returns §2',
        'The handbook allows unopened items within 14 days. Day ten is inside that window.',
      ],
      [
        'Opened',
        'Ask a returns specialist',
        'The handbook gives no rule for opened items. A person needs to check before the customer gets an answer.',
      ],
    ],
  },
  'inbound-call-routing': {
    icon: 'phone',
    accent: '#11614A',
    darkAccent: '#78E0B4',
    prompt: 'Why is the customer calling?',
    choices: [
      [
        'Charged twice',
        'Billing team',
        'A duplicate charge is flagged with the order reference so Billing can check both entries.',
      ],
      [
        'Unclear reason',
        'General enquiries',
        'An adviser takes the call and asks what the caller needs in their own words.',
      ],
      [
        'Bereavement',
        'Specialist support',
        'A specialist receives a discreet handover so the caller needn’t repeat the news.',
      ],
    ],
  },
  'approval-workflow-assistant': {
    icon: 'route',
    accent: '#87432B',
    darkAccent: '#FFAB86',
    prompt: 'Which request is waiting?',
    choices: [
      [
        'Laptop',
        'Line manager',
        'The new starter’s standard laptop is within the manager’s limit. One approval is needed.',
      ],
      [
        'Subscription',
        'Line manager, then finance',
        'The annual design tool exceeds the manager’s limit. Both reviews are required before purchase.',
      ],
      [
        'New supplier',
        'Procurement review',
        'Registration details are missing. Procurement requests them before the order can proceed.',
      ],
    ],
  },
  'document-intake-review': {
    icon: 'eye',
    accent: '#65518B',
    darkAccent: '#CBB1FF',
    prompt: 'Can accounts read the purchase order?',
    choices: [
      [
        'Clear scan',
        'PO 4182 · ready to check',
        'The supplier, date and order number are legible. Accounts can check them against the order in one pass.',
      ],
      [
        'Smudged scan',
        'One field needs review',
        'The last digit of PO 418… is unclear. The reviewer sees the original scan beside the two confirmed fields.',
      ],
    ],
  },
  'candidate-shortlisting-support': {
    icon: 'people',
    accent: '#8F395C',
    darkAccent: '#FFA8CB',
    prompt: 'Check a requirement against a sample CV',
    choices: [
      [
        'Reporting',
        'Evidence in the CV',
        '“Prepared weekly service reports” gives the recruiter a concrete example to discuss at interview.',
      ],
      [
        'Mentoring',
        'A question for the recruiter',
        'The CV gives no mentoring example. Ask about coaching a colleague before drawing a conclusion. No score or hiring decision is made.',
      ],
    ],
  },
  'demand-forecasting': {
    icon: 'chart',
    accent: '#705612',
    darkAccent: '#F2D382',
    prompt: 'Plan next week’s warehouse capacity',
    choices: [
      [
        'Regular week',
        '920–1,040 orders',
        'A 1,100-order shift covers this range. Keep the current plan and review actual orders midweek.',
      ],
      [
        'Promotion',
        '1,180–1,420 orders',
        'The range exceeds the shift by 80–320 orders. The planner can reserve an overflow slot.',
      ],
    ],
  },
};
