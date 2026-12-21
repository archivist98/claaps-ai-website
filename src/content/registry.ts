import { solutionRecords } from '@content-source';
import { selectPublic, toSummary } from '@/lib/catalogue';
import type { CapabilityId, SolutionRecord, SolutionSummary, TeamId } from '@/types/solution';

/**
 * Validated public solutions. Withheld records are filtered out here, on the
 * server at build time, so they never reach a page, client data or metadata.
 * `@content-source` points at src/content/solutions, or at the isolated test
 * fixtures when built with CLAAPS_CONTENT=fixtures.
 */
export const publicSolutions: SolutionRecord[] = selectPublic(solutionRecords);

export function getSolution(slug: string): SolutionRecord | undefined {
  return publicSolutions.find((solution) => solution.slug === slug);
}

export function getSolutionSummaries(): SolutionSummary[] {
  return publicSolutions.map(toSummary);
}

/** Featured solutions for the homepage (3–6), falling back to catalogue order. */
export function getFeaturedSolutions(): SolutionRecord[] {
  const featured = publicSolutions.filter((solution) => solution.featured);
  const list = featured.length >= 3 ? featured : publicSolutions;
  return list.slice(0, 6);
}

export function getSolutionsForCapability(id: CapabilityId): SolutionRecord[] {
  return publicSolutions.filter((solution) => solution.categories.includes(id));
}

/** Other public solutions that share a capability, for "related" links. */
export function getRelatedSolutions(record: SolutionRecord, limit = 3): SolutionRecord[] {
  return publicSolutions
    .filter((other) => other.slug !== record.slug)
    .map((other) => ({
      other,
      shared: other.categories.filter((id) => record.categories.includes(id)).length,
    }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared || a.other.order - b.other.order)
    .slice(0, limit)
    .map(({ other }) => other);
}

/** Public solutions for a team pathway on the Industries page. */
export function getSolutionsForTeam(id: TeamId): SolutionRecord[] {
  return publicSolutions.filter((solution) => solution.teams?.includes(id));
}
