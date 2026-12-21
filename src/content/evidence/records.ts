import type { CaseStudy, Industry } from '@/types/case-study';

/**
 * Client case studies and industry pages. Both lists stay empty until a client
 * or the company approves publication in writing; record the approval in each
 * entry. Unapproved entries are filtered out at build time (src/lib/evidence.ts).
 */
export const caseStudyRecords: CaseStudy[] = [];

export const industryRecords: Industry[] = [];
