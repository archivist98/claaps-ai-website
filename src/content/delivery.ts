/**
 * The delivery process from the company guide, explained through one running
 * example so each stage shows what CLAAPS does and what the client brings.
 */

export interface DeliveryStage {
  id: string;
  name: string;
  /** What the stage is for, in general terms. */
  purpose: string;
  /** What CLAAPS does in the running example. */
  we: string;
  /** What the client contributes in the running example. */
  you: string;
}

export const deliveryExample = {
  solutionSlug: 'policy-answer-assistant',
  label: 'Example: a policy answer assistant for a returns team',
};

export const deliveryStages: DeliveryStage[] = [
  {
    id: 'discover',
    name: 'Discover',
    purpose: 'Agree the problem worth solving and how success will be measured.',
    we: 'Map the questions staff answer most often and where the answers live today.',
    you: 'The returns handbook, a sample of real customer questions and time with the people who answer them.',
  },
  {
    id: 'design',
    name: 'Design',
    purpose: 'Decide what the system may do on its own and when a person takes over.',
    we: 'Define what the assistant may answer, what it must cite and when it must hand over.',
    you: 'Agreement on the handover rules and who receives escalated questions.',
  },
  {
    id: 'build',
    name: 'Build',
    purpose: 'Build the smallest version that can be tested on real material.',
    we: 'Build search over the approved documents and test answers against your sample questions.',
    you: 'Reviews of test answers, marking any that are wrong or incomplete.',
  },
  {
    id: 'integrate',
    name: 'Integrate',
    purpose: 'Connect it to the systems and channels people already use.',
    we: 'Connect the assistant to the intranet and support desk your staff already use.',
    you: 'System access, a security review and an owner for each connected system.',
  },
  {
    id: 'deploy',
    name: 'Deploy & improve',
    purpose: 'Release to a pilot group, measure, then widen use.',
    we: 'Release to a pilot team, monitor answer quality and update as policies change.',
    you: 'A content owner who approves policy changes and reviews flagged answers.',
  },
];
