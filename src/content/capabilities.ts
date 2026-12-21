import type { CapabilityId } from '@/types/solution';
import type { VisualId } from '@/types/visual';

export interface Capability {
  id: CapabilityId;
  /** Full name used in headings. */
  name: string;
  /** Short label used for filters and chips. */
  short: string;
  label: string;
  accent: string;
  tint: string;
  darkAccent: string;
  /** One plain-language sentence. */
  summary: string;
  /** The value in one short line, for selectors and cards. */
  outcome: string;
  /** The capability's scene (src/content/visuals.ts). */
  image: VisualId;
  /** What it is, for someone who has never heard the term. */
  explainer: string[];
  /** Business situations where it helps. */
  goodFit: string[];
  /** How CLAAPS builds it, for engineering leads. */
  howWeBuild: string[];
  /** Limits and things to plan for. */
  watchFor: string[];
}

/** The seven capability families from the company guide, in its order. */
export const capabilities: Capability[] = [
  {
    id: 'voice-ai',
    name: 'Voice AI & conversational agents',
    short: 'Voice AI',
    label: 'Voice AI',
    accent: '#0F766E',
    darkAccent: '#61DACC',
    tint: '#DDF8F4',
    outcome: 'Callers reach the right team, and the team already knows why they’re calling.',
    image: 'capability-voice-ai',
    summary:
      'Phone and voice assistants that understand why someone is calling, handle routine requests and pass the rest to the right person.',
    explainer: [
      'A voice agent answers a call, turns the caller’s words into text and works out what they need. It can complete a routine request, such as checking an order, or connect the caller to the right team with a written summary.',
      'Callers speak naturally instead of pressing through menus, and the person who picks up already knows why they are calling.',
    ],
    goodFit: [
      'Callers wait in queues for requests a system could answer or route.',
      'Calls are transferred between teams because menu options don’t match real reasons.',
      'After-hours calls need a reliable first response and a clear next step.',
    ],
    howWeBuild: [
      'Speech recognition tested on recordings of your own calls, accents and vocabulary.',
      'Call-reason detection with confidence thresholds that decide when a person takes over.',
      'Integration with your telephony platform and customer records through their existing interfaces.',
      'Summaries written into the ticket or CRM record before the handover.',
    ],
    watchFor: [
      'Line quality and unfamiliar vocabulary affect accuracy, so we measure it before go-live.',
      'Callers must always be able to reach a person quickly.',
    ],
  },
  {
    id: 'chatbots',
    name: 'AI chatbots',
    short: 'Chatbots',
    label: 'AI Chatbots',
    accent: '#254BC9',
    darkAccent: '#93AEFF',
    tint: '#E2EBFF',
    outcome: 'Routine questions answered from approved content, with a person one step away.',
    image: 'capability-chatbots',
    summary:
      'Chat assistants for customers or staff that answer from approved content, show where each answer came from and hand over when they can’t help.',
    explainer: [
      'An AI chatbot holds a conversation in a website, app or messaging channel. Unlike a scripted bot, it understands questions phrased in many ways and answers from content you approve.',
      'Good chatbots are honest about their limits: they cite their sources, ask a clarifying question when needed and hand the conversation to a person with the history attached.',
    ],
    goodFit: [
      'The same questions arrive every day through chat or email.',
      'Staff need quick answers from internal policies or product information.',
      'Customers expect help outside office hours.',
    ],
    howWeBuild: [
      'Answers grounded in approved content, with a link to the source.',
      'Conversation design that covers clarifying questions, refusals and handover.',
      'Evaluation sets built from real questions to measure accuracy before launch.',
      'Deployment in your website, intranet, support desk or messaging channel.',
    ],
    watchFor: [
      'A chatbot is only as good as the content behind it; outdated pages produce outdated answers.',
      'Topics involving money, health or legal rights need agreed handover rules.',
    ],
  },
  {
    id: 'generative-ai',
    name: 'Generative AI & LLM applications',
    short: 'Generative AI',
    label: 'Generative AI',
    accent: '#92511D',
    darkAccent: '#FFB77E',
    tint: '#FFF0DC',
    outcome: 'First drafts and summaries of your documents, checked by a person before use.',
    image: 'capability-generative-ai',
    summary:
      'Applications built on large language models that draft, summarise, classify and extract information, with review steps where accuracy matters.',
    explainer: [
      'Large language models (LLMs) read and write text. Inside a well-designed application they can summarise a long case file, draft a reply for a person to check, sort incoming requests or pull specific fields out of documents.',
      'The value comes from the application around the model: the data it can see, the checks on its output and the point where a person reviews the result.',
    ],
    goodFit: [
      'Teams spend hours summarising, drafting or re-keying text.',
      'Requests need to be sorted and prioritised before anyone can act.',
      'Information is locked in documents in many formats.',
    ],
    howWeBuild: [
      'Model selection based on data sensitivity, cost and response time, including private deployment where required.',
      'Prompts, tools and guardrails tested against evaluation sets drawn from your own material.',
      'Human review built into the workflow wherever an error would be costly.',
      'Monitoring of output quality and running cost after launch.',
    ],
    watchFor: [
      'Language models can state wrong things confidently; outputs that matter need checks or review.',
      'Sensitive data needs a deployment that keeps it inside your approved environment.',
    ],
  },
  {
    id: 'knowledge-search',
    name: 'RAG & enterprise knowledge search',
    short: 'Knowledge search',
    label: 'Knowledge Search',
    accent: '#237044',
    darkAccent: '#82D995',
    tint: '#E1F5E7',
    outcome: 'Answers from your own documents, with the passage each one came from.',
    image: 'capability-knowledge-search',
    summary:
      'Search that finds the passage answering a question across policies, manuals and records, and cites it. Often called retrieval-augmented generation (RAG).',
    explainer: [
      'Retrieval-augmented generation, or RAG, means the system first finds the passages in your own documents that relate to a question, then writes an answer using only those passages, and shows them.',
      'For your team, that means answers that can be checked: every answer points to the paragraph it came from, and when no paragraph supports an answer, the system says so.',
    ],
    goodFit: [
      'Staff search long policies, manuals or contracts while a customer waits.',
      'Different people give different answers to the same question.',
      'Knowledge sits across many systems and file formats.',
    ],
    howWeBuild: [
      'Document parsing that keeps headings, tables and section numbers so citations are precise.',
      'Keyword and vector search combined, tuned and measured on real questions.',
      'Answer rules that require a supporting passage and decline otherwise.',
      'Access controls so people only retrieve documents they are allowed to see.',
    ],
    watchFor: [
      'Answers are only as current as the documents; each source needs an owner.',
      'Scanned or poorly structured documents need extraction checks before they are added.',
    ],
  },
  {
    id: 'automation',
    name: 'AI agents & workflow automation',
    short: 'Automation',
    label: 'Workflow Automation',
    accent: '#485465',
    darkAccent: '#C1CFDF',
    tint: '#E8EDF3',
    outcome: 'Requests checked against your rules and moved to the right next step.',
    image: 'capability-automation',
    summary:
      'Agents that move routine work between systems: reading requests, checking rules, preparing approvals and recording what happened.',
    explainer: [
      'An AI agent is software that can take steps on its own: read a request, look something up in another system, check it against a rule and prepare the next action. Workflow automation connects those steps into a process with clear owners.',
      'We design agents with defined permissions and checkpoints, so routine steps run automatically and decisions that matter go to a person.',
    ],
    goodFit: [
      'Requests arrive incomplete and someone has to chase the missing details.',
      'Work waits in inboxes for the right person to pick it up.',
      'The same checks are repeated by hand for every case.',
    ],
    howWeBuild: [
      'Process mapping that separates routine steps from decisions.',
      'Agents with the least access they need to the systems they touch.',
      'Rules, thresholds and approvals defined by the process owner.',
      'A complete log of every action, for audit and improvement.',
    ],
    watchFor: [
      'Automating a broken process makes it fail faster, so we fix the process design first.',
      'Every agent needs an owner and a way to pause it.',
    ],
  },
  {
    id: 'predictive-analytics',
    name: 'Data intelligence and predictive analytics',
    short: 'Predictive analytics',
    label: 'Predictive Analytics',
    accent: '#856300',
    darkAccent: '#F3D35D',
    tint: '#FFF6CF',
    outcome: 'Forecasts with a likely range, so plans allow for uncertainty.',
    image: 'capability-predictive-analytics',
    summary:
      'Forecasts and risk signals built from your operational data and presented with the uncertainty that comes with them.',
    explainer: [
      'Predictive analytics uses patterns in historical data to estimate what is likely to happen next, such as demand next month, which cases may escalate or where stock will run short.',
      'A useful forecast comes with a range and a track record. We show both, so planners can see how far to rely on it.',
    ],
    goodFit: [
      'Plans depend on last year’s figures and experience.',
      'Capacity, staffing or stock regularly misses demand.',
      'Data exists but nobody has time to turn it into decisions.',
    ],
    howWeBuild: [
      'Data pipelines that clean and join the sources a forecast needs.',
      'Models tested against past periods before anyone relies on them.',
      'Forecasts delivered with ranges into the tools planners already use.',
      'Accuracy tracked against actual results over time.',
    ],
    watchFor: [
      'Forecasts need enough history; new products or sites start with wider ranges.',
      'Sudden changes in the world are not visible in past data.',
    ],
  },
  {
    id: 'custom-ai',
    name: 'Custom AI engineering',
    short: 'Custom AI',
    label: 'Custom AI Engineering',
    accent: '#B71D32',
    darkAccent: '#FF8C9C',
    tint: '#FFE8EC',
    outcome: 'Models built and tested on your data, running inside your own systems.',
    image: 'capability-custom-ai',
    summary:
      'Bespoke models, evaluation and integration when an off-the-shelf approach doesn’t fit your data, constraints or systems.',
    explainer: [
      'Some problems need more than configuring an existing tool: a model trained on your own data, a deployment inside your network or an integration with systems that have no ready-made connector.',
      'Custom engineering covers that work end to end, from data preparation and model training to evaluation, deployment and monitoring.',
    ],
    goodFit: [
      'Your data or constraints rule out standard tools.',
      'Accuracy must be proven against your own test cases.',
      'AI must run inside your infrastructure or connect to older systems.',
    ],
    howWeBuild: [
      'Data preparation, labelling plans and model training where needed.',
      'Evaluation suites that reflect your real cases and the cost of each kind of error.',
      'Deployment to cloud or on-premises infrastructure, with monitoring.',
      'Documentation and handover so your team can operate what we build.',
    ],
    watchFor: [
      'Custom models need representative data and time to evaluate properly.',
      'Ongoing ownership must be planned from the start.',
    ],
  },
];

export function getCapability(id: string): Capability | undefined {
  return capabilities.find((capability) => capability.id === id);
}

export function capabilityLabel(id: CapabilityId): string {
  return getCapability(id)?.short ?? id;
}
