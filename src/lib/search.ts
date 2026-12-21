import { CAPABILITY_IDS, type CapabilityId, type SolutionSummary } from '@/types/solution';

export interface CatalogueFilter {
  query: string;
  category: CapabilityId | null;
}

export const EMPTY_FILTER: CatalogueFilter = { query: '', category: null };

/** Trims, lowercases and collapses inner whitespace. */
export function normaliseQuery(query: string): string {
  return query.trim().replace(/\s+/g, ' ').toLowerCase();
}

type Searchable = Pick<SolutionSummary, 'name' | 'problem' | 'summary' | 'categories'>;

/**
 * Search matches the title, problem or description; the category must also
 * match when one is chosen. Both conditions apply together.
 */
export function filterSolutions<T extends Searchable>(
  items: readonly T[],
  filter: CatalogueFilter,
): T[] {
  const query = normaliseQuery(filter.query);
  return items.filter((item) => {
    if (filter.category && !item.categories.includes(filter.category)) return false;
    if (!query) return true;
    return [item.name, item.problem, item.summary].some((field) =>
      field.toLowerCase().includes(query),
    );
  });
}

export function isCapabilityId(value: string | null | undefined): value is CapabilityId {
  return !!value && (CAPABILITY_IDS as readonly string[]).includes(value);
}

/** Reads `?q=` and `?category=` and ignores anything it doesn't recognise. */
export function parseFilter(params: URLSearchParams): CatalogueFilter {
  const category = params.get('category');
  return {
    query: params.get('q') ?? '',
    category: isCapabilityId(category) ? category : null,
  };
}

/** Writes a filter back to a query string, leaving out empty values. */
export function filterToSearch(filter: CatalogueFilter): string {
  const params = new URLSearchParams();
  if (filter.query.trim()) params.set('q', filter.query.trim());
  if (filter.category) params.set('category', filter.category);
  const search = params.toString();
  return search ? `?${search}` : '';
}
