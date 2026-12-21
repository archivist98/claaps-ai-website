import { describe, expect, it } from 'vitest';
import { selectPublic, toSummary } from '@/lib/catalogue';
import {
  EMPTY_FILTER,
  filterSolutions,
  filterToSearch,
  normaliseQuery,
  parseFilter,
} from '@/lib/search';
import { solutionRecords } from '../fixtures/solutions';

const catalogue = selectPublic(solutionRecords).map(toSummary);
const names = (filter: Parameters<typeof filterSolutions>[1]) =>
  filterSolutions(catalogue, filter).map((solution) => solution.name);

describe('filterSolutions', () => {
  it('follows the agreed search sequence on the isolated fixtures', () => {
    expect(names({ query: '  PoLiCy  ', category: null })).toEqual(['Policy finder']);
    expect(names({ query: '  PoLiCy  ', category: 'voice-ai' })).toEqual([]);
    expect(names({ query: '', category: 'voice-ai' })).toEqual(['Call routing']);
    expect(names(EMPTY_FILTER)).toEqual(['Policy finder', 'Call routing']);
  });

  it('never returns the withheld record', () => {
    expect(names({ query: 'archive', category: null })).toEqual([]);
    expect(names({ query: '', category: 'knowledge-search' })).toEqual(['Policy finder']);
  });

  it('matches the problem and description as well as the name', () => {
    expect(names({ query: 'wrong team', category: null })).toEqual(['Call routing']);
    expect(names({ query: 'where it came from', category: null })).toEqual(['Policy finder']);
  });
});

describe('query handling', () => {
  it('normalises case and whitespace', () => {
    expect(normaliseQuery('  Policy   FINDER ')).toBe('policy finder');
  });

  it('reads the address bar and ignores unknown categories', () => {
    expect(parseFilter(new URLSearchParams('q=policy&category=voice-ai'))).toEqual({
      query: 'policy',
      category: 'voice-ai',
    });
    expect(parseFilter(new URLSearchParams('category=telepathy'))).toEqual(EMPTY_FILTER);
  });

  it('writes only the values that are set', () => {
    expect(filterToSearch(EMPTY_FILTER)).toBe('');
    expect(filterToSearch({ query: '  policy ', category: null })).toBe('?q=policy');
    expect(filterToSearch({ query: '', category: 'automation' })).toBe('?category=automation');
  });
});
