import { caseStudyRecords, industryRecords } from '@content-source';
import { reviewPlaceholders as placeholders } from '@review-placeholders';
import { selectApprovedCaseStudies, selectApprovedIndustries } from '@/lib/evidence';
import { publicSolutions } from '@/content/registry';
import type { CaseStudy } from '@/types/case-study';

/** Approved, publishable case studies (none until a client approves one). */
export const approvedCaseStudies: CaseStudy[] = selectApprovedCaseStudies(caseStudyRecords);

/** Approved industry entries, linked only to public solutions. */
export const approvedIndustries = selectApprovedIndustries(
  industryRecords,
  publicSolutions.map((solution) => solution.slug),
);

/** Review-only placeholders; always empty in the normal build. */
export const reviewPlaceholders = placeholders;

/** Shows the reporting structure with fictional content and no claimed results. */
export const exampleCaseStudy: CaseStudy = {
  slug: 'returns-policy-answers',
  title: 'Policy answers for a returns team',
  kind: 'example',
  solutionSlug: 'policy-answer-assistant',
  problem:
    'Customer service staff search a long returns handbook during calls. Answers vary between staff, and simple questions are escalated because the right clause is hard to find.',
  approach: [
    'Collected real questions from a sample of calls and mapped where each answer lives in the handbook.',
    'Agreed which questions the assistant may answer and when it must hand over to a person.',
    'Built search over the approved handbook and tested answers against the sample questions with the team.',
    'Released to a pilot group inside the support desk they already use.',
  ],
  result: {
    heading: 'What the pilot would measure',
    points: [
      'Share of test questions answered correctly with the right clause cited.',
      'Time from question to answer during calls.',
      'How often questions are handed over, and why.',
    ],
  },
};
