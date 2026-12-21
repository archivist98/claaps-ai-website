import type { CaseStudy, Industry } from '@/types/case-study';
import { ContentError } from './catalogue';

const hasApproval = (approval: { approvedBy: string; date: string } | undefined) =>
  Boolean(approval?.approvedBy.trim() && approval.date.trim());

/**
 * Case studies that may be published: `approved` records with a recorded
 * approval and a named client. Anything else is dropped here, at build time,
 * so it never reaches a page or client data. Duplicate slugs fail the build.
 */
export function selectApprovedCaseStudies(records: readonly CaseStudy[]): CaseStudy[] {
  const seen = new Set<string>();
  for (const record of records) {
    if (seen.has(record.slug)) {
      throw new ContentError(`Duplicate case study slug "${record.slug}".`);
    }
    seen.add(record.slug);
  }
  return records.filter(
    (record) =>
      record.kind === 'approved' && Boolean(record.client?.trim()) && hasApproval(record.approval),
  );
}

/** Industry entries with a recorded approval, limited to the given public solution slugs. */
export function selectApprovedIndustries(
  records: readonly Industry[],
  publicSlugs: readonly string[],
): Industry[] {
  return records
    .filter((record) => hasApproval(record.approval))
    .map((record) => ({
      ...record,
      solutionSlugs: record.solutionSlugs.filter((slug) => publicSlugs.includes(slug)),
    }));
}
