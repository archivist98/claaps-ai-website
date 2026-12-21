import type { SolutionRecord } from '@/types/solution';

export const candidateShortlistingSupport: SolutionRecord = {
  slug: 'candidate-shortlisting-support',
  name: 'Candidate shortlisting support',
  visibility: 'public',
  kind: 'example',
  order: 5,
  audience: 'Recruitment and HR teams handling large numbers of applications',
  problem: 'Recruiters read hundreds of applications against the same criteria.',
  summary:
    'Shows where each application meets the criteria your team sets, with quoted evidence, so recruiters decide consistently.',
  problemDetail: [
    'A single role can attract hundreds of applications. Recruiters read each one against the same requirements, and consistency drops as the pile grows.',
    'Strong candidates can be missed because their experience is described differently from the job advert.',
  ],
  solution: [
    'The tool reads each application and shows where it does or doesn’t meet each criterion your team defines, quoting the relevant lines. It does not assess anything outside those criteria.',
    'Recruiters review the evidence and make every shortlisting decision. Criteria and outcomes can be reviewed for consistency and fairness.',
  ],
  categories: ['generative-ai', 'custom-ai'],
  teams: ['people'],
  features: [
    {
      title: 'Criteria set by your team',
      detail: 'Recruiters define the requirements; the tool assesses only against those.',
    },
    {
      title: 'Evidence, not scores alone',
      detail: 'Each criterion shows the lines from the application that support it.',
    },
    {
      title: 'Different wording understood',
      detail: 'Equivalent experience is recognised even when it is described differently.',
    },
    {
      title: 'People make the decisions',
      detail: 'The tool organises evidence; recruiters choose the shortlist.',
    },
    {
      title: 'Fairness reviews built in',
      detail: 'Criteria and outcomes can be checked for consistency across applicant groups.',
    },
  ],
  workflow: [
    { title: 'Set criteria', detail: 'Recruiters set the requirements for the role.' },
    {
      title: 'Read applications',
      detail: 'Each application is read and matched against every criterion.',
    },
    {
      title: 'Show evidence',
      detail: 'Matches and gaps are shown with quotes from the application.',
    },
    {
      title: 'Recruiter decides',
      detail: 'Recruiters review the evidence and choose the shortlist.',
    },
  ],
  handover: [
    'Every shortlisting decision is made by a recruiter.',
    'Applications in an unexpected format are passed to a recruiter without assessment.',
    'Changes to criteria are approved by the hiring manager.',
  ],
  limits: [
    'It assesses only the criteria you define and the information in the application.',
    'Use in hiring needs a fairness review and must follow the employment law that applies to you.',
    'It does not make or recommend hiring decisions.',
  ],
  demoAsks: [
    'Use a role description and anonymised applications of your own.',
    'Change a criterion and see how the evidence changes.',
    'Review how the tool explains a gap.',
  ],
  buildingBlocks: [
    'Document parsing',
    'Large language model for criteria matching',
    'Evaluation and fairness testing',
    'Applicant tracking system integration',
  ],
  visual: {
    image: 'solution-candidate-criteria',
    description:
      'Example screen: an application matched against four criteria, three met with quoted evidence and one gap.',
  },
};
