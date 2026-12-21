/**
 * Content model for AI solutions. One record supplies everything a solution
 * needs across the homepage, catalogue, detail page and enquiry form.
 */

import type { VisualId } from './visual';

export const CAPABILITY_IDS = [
  'voice-ai',
  'chatbots',
  'generative-ai',
  'knowledge-search',
  'automation',
  'predictive-analytics',
  'custom-ai',
] as const;

export type CapabilityId = (typeof CAPABILITY_IDS)[number];

/** Teams a solution helps; drives "find solutions by team" (src/content/teams.ts). */
export const TEAM_IDS = ['customer-service', 'finance-operations', 'people', 'planning'] as const;

export type TeamId = (typeof TEAM_IDS)[number];

/**
 * The solution's own product screen (a key in src/content/visuals.ts) and one
 * sentence saying what it shows, used as its visible caption.
 */
export interface SolutionVisual {
  image: VisualId;
  description: string;
}

/**
 * `public` records are published. `withheld` records stay in the content
 * folder for later approval but never reach pages, client data, search,
 * enquiry choices or metadata.
 */
export type SolutionVisibility = 'public' | 'withheld';

/**
 * `example` marks illustrative content used until real inventory is approved.
 * `product` and `implementation` are reserved for approved records.
 */
export type SolutionKind = 'example' | 'product' | 'implementation';

export interface SolutionFeature {
  title: string;
  detail: string;
}

export interface WorkflowStep {
  title: string;
  detail: string;
}

/** A verified, approved outcome. Never add illustrative numbers here. */
export interface EvidenceItem {
  value: string;
  label: string;
  /** Where the figure comes from, for example a named project report. */
  source: string;
  /** Who approved publication. */
  approvedBy: string;
}

/** One scripted scenario for an input → checks → result demonstration. */
export interface RouteScenario {
  id: string;
  /** Short label for the scenario selector. */
  label: string;
  input: { heading: string; body: string };
  checks: { label: string; value: string; status: 'pass' | 'flag' | 'info' }[];
  result: {
    /** `person` when the scenario ends with a human decision rather than automation. */
    outcome: 'automated' | 'person';
    destination: string;
    detail: string;
  };
}

export type SolutionDemo =
  | { kind: 'answer-trace' }
  | { kind: 'route'; title: string; inputLabel: string; scenarios: RouteScenario[] };

export interface SolutionRecord {
  slug: string;
  name: string;
  visibility: SolutionVisibility;
  kind: SolutionKind;
  /** Shown on the homepage when true. */
  featured?: boolean;
  /** Sort order in the catalogue (ascending). */
  order: number;
  /** Who the solution serves. */
  audience: string;
  /** The business problem in one sentence. Searchable. */
  problem: string;
  /** One-line business value. Searchable. */
  summary: string;
  problemDetail: string[];
  solution: string[];
  categories: CapabilityId[];
  /** Teams it helps. Optional; records without teams are left out of team pathways. */
  teams?: TeamId[];
  /** 4–8 concrete features, written as outcomes. */
  features: SolutionFeature[];
  /** 3–6 steps. */
  workflow: WorkflowStep[];
  /** When a person steps in. */
  handover: string[];
  /** What the solution does not do. */
  limits: string[];
  /** What to ask for in a demo. */
  demoAsks: string[];
  /** Technology categories. For examples these are typical building blocks. */
  buildingBlocks: string[];
  visual: SolutionVisual;
  demo?: SolutionDemo;
  /** Verified outcomes only. Leave out when there are none. */
  evidence?: EvidenceItem[];
}

/** The subset of a public record that client components receive. */
export type SolutionSummary = Pick<
  SolutionRecord,
  'slug' | 'name' | 'kind' | 'audience' | 'problem' | 'summary' | 'categories' | 'visual'
>;
