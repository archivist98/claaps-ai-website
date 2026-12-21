/**
 * Raster imagery for capabilities and solutions.
 *
 * Stock is immutable. Only solution screens are built by npm run visuals.
 */
export const VISUAL_IDS = [
  'capability-voice-ai',
  'capability-chatbots',
  'capability-generative-ai',
  'capability-knowledge-search',
  'capability-automation',
  'capability-predictive-analytics',
  'capability-custom-ai',
  'stock-policy-answer-assistant',
  'stock-inbound-call-routing',
  'stock-approval-workflow-assistant',
  'stock-document-intake-review',
  'stock-candidate-shortlisting-support',
  'stock-demand-forecasting',
  'solution-policy-answer',
  'solution-call-routing',
  'solution-approval-routing',
  'solution-document-intake',
  'solution-candidate-criteria',
  'solution-demand-forecast',
] as const;

export type VisualId = (typeof VISUAL_IDS)[number];

/** Widths written for every visual. */
export const VISUAL_WIDTHS = [640, 960, 1280, 1600] as const;

export interface VisualAsset {
  /** Intrinsic size of the largest file; sets the aspect ratio before it loads. */
  width: number;
  height: number;
  /** Describes what the image shows. Key facts are also in the page text. */
  alt: string;
  origin: 'stock-photo' | 'rendered-example';
  /** Register URL for stock photographs. */
  source?: string;
  /** CSS object-position when a box crops the image (photographs only). */
  focus?: string;
}
