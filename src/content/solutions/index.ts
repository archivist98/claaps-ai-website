import type { SolutionRecord } from '@/types/solution';
import { approvalWorkflowAssistant } from './approval-workflow-assistant';
import { candidateShortlistingSupport } from './candidate-shortlisting-support';
import { demandForecasting } from './demand-forecasting';
import { documentIntakeReview } from './document-intake-review';
import { inboundCallRouting } from './inbound-call-routing';
import { policyAnswerAssistant } from './policy-answer-assistant';

/**
 * Every solution record, public and withheld. To add a solution, create a
 * file next to this one and add it to the list (see README → Adding a solution).
 */
export const solutionRecords: SolutionRecord[] = [
  policyAnswerAssistant,
  inboundCallRouting,
  approvalWorkflowAssistant,
  documentIntakeReview,
  candidateShortlistingSupport,
  demandForecasting,
];
