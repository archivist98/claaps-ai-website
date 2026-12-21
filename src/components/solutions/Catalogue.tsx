'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { ButtonLink } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import {
  EMPTY_FILTER,
  filterSolutions,
  filterToSearch,
  parseFilter,
  type CatalogueFilter,
} from '@/lib/search';
import type { CapabilityId, SolutionSummary } from '@/types/solution';
import { SolutionCard, SolutionGroup } from './SolutionCard';

export interface CatalogueCategory {
  id: CapabilityId;
  label: string;
}

interface CatalogueProps {
  solutions: SolutionSummary[];
  categories: CatalogueCategory[];
}

/** Writes the filter to the address bar so Back and reload restore it. */
function writeUrl(filter: CatalogueFilter) {
  const next = filterToSearch(filter);
  if (next !== window.location.search) {
    window.history.replaceState(null, '', `${window.location.pathname}${next}`);
  }
}

/** The interactive catalogue, driven by `?q=` and `?category=`. */
export function Catalogue({ solutions, categories }: CatalogueProps) {
  const params = useSearchParams();
  const paramString = params.toString();
  const [syncedParams, setSyncedParams] = useState(paramString);
  const [filter, setFilter] = useState<CatalogueFilter>(() =>
    parseFilter(new URLSearchParams(paramString)),
  );

  // Adopt address-bar changes made elsewhere (Back, Forward, a link), but keep
  // the visitor's own typing, including spaces between words.
  if (paramString !== syncedParams) {
    setSyncedParams(paramString);
    const fromUrl = parseFilter(new URLSearchParams(paramString));
    if (filterToSearch(fromUrl) !== filterToSearch(filter)) setFilter(fromUrl);
  }

  useEffect(() => {
    const id = window.setTimeout(() => writeUrl(filter), 250);
    return () => window.clearTimeout(id);
  }, [filter]);

  return (
    <CatalogueView
      solutions={solutions}
      categories={categories}
      filter={filter}
      onChange={setFilter}
      onLeave={() => writeUrl(filter)}
    />
  );
}

/** Server-rendered first view: every solution, controls ready to hydrate. */
export function CatalogueFallback({ solutions, categories }: CatalogueProps) {
  return <CatalogueView solutions={solutions} categories={categories} filter={EMPTY_FILTER} />;
}

interface CatalogueViewProps extends CatalogueProps {
  filter: CatalogueFilter;
  onChange?: (filter: CatalogueFilter) => void;
  /** Called before a result is opened, so the filter is saved first. */
  onLeave?: () => void;
}

/**
 * Results that stay glide from their old place to their new one; results that
 * join rise in after them; results that leave go at once. Positions are read
 * just before the filter changes, then compared after the new layout.
 */
function useResultMotion(resultKey: string, enabled: boolean) {
  const listRef = useRef<HTMLUListElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);

  const capture = () => {
    const positions = new Map<string, DOMRect>();
    for (const item of Array.from(listRef.current?.children ?? []) as HTMLElement[]) {
      if (item.dataset.slug) positions.set(item.dataset.slug, item.getBoundingClientRect());
    }
    before.current = positions;
  };

  useLayoutEffect(() => {
    const previous = before.current;
    before.current = null;
    const list = listRef.current;
    if (!enabled || !previous || !list) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';
    let joining = 0;
    for (const item of Array.from(list.children) as HTMLElement[]) {
      const now = item.getBoundingClientRect();
      const was = item.dataset.slug ? previous.get(item.dataset.slug) : undefined;
      if (was) {
        const dx = was.left - now.left;
        const dy = was.top - now.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
        item.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
          duration: 560,
          easing: ease,
        });
      } else {
        item.animate(
          [
            { opacity: 0, transform: 'translateY(18px) scale(0.98)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 560, delay: 90 + Math.min(joining, 5) * 70, easing: ease, fill: 'backwards' },
        );
        joining += 1;
      }
    }
  }, [resultKey, enabled]);

  return { listRef, capture };
}

function CatalogueView({ solutions, categories, filter, onChange, onLeave }: CatalogueViewProps) {
  const searchId = useId();
  const interactive = Boolean(onChange);
  const results = filterSolutions(solutions, filter);
  const hasQuery = filter.query.trim().length > 0;
  const active = hasQuery || filter.category !== null;
  const categoryLabel = categories.find((item) => item.id === filter.category)?.label;
  const { listRef, capture } = useResultMotion(
    results.map((item) => item.slug).join(' '),
    interactive,
  );
  const change = (next: CatalogueFilter) => {
    capture();
    onChange?.(next);
  };
  const update = (next: Partial<CatalogueFilter>) => change({ ...filter, ...next });

  return (
    <div>
      <div className="rounded-xl border border-line bg-surface p-4 shadow-raise sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-6">
          <div className="lg:w-[24rem] lg:shrink-0">
            <label htmlFor={searchId} className="text-small font-semibold text-steel-900">
              Search solutions
            </label>
            <div className="relative mt-1.5">
              <Icon
                name="search"
                size={18}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
              />
              <input
                id={searchId}
                type="search"
                value={filter.query}
                onChange={(event) => update({ query: event.target.value })}
                readOnly={!interactive}
                placeholder="A problem, name or task"
                autoComplete="off"
                spellCheck={false}
                className="h-12 w-full rounded-sm border border-line-strong bg-surface pr-12 pl-10 text-body text-ink placeholder:text-ink-muted focus-visible:border-steel-900 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-search-cancel-button]:appearance-none"
              />
              {filter.query && (
                <button
                  type="button"
                  onClick={() => update({ query: '' })}
                  className="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-steel-50 hover:text-steel-900"
                >
                  <Icon name="close" size={18} />
                  <span className="sr-only">Clear search</span>
                </button>
              )}
            </div>
          </div>

          <fieldset className="min-w-0 flex-1">
            <legend className="text-small font-semibold text-steel-900">Capability</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <FilterChip
                pressed={filter.category === null}
                disabled={!interactive}
                onClick={() => update({ category: null })}
              >
                All
              </FilterChip>
              {categories.map((category) => (
                <FilterChip
                  key={category.id}
                  pressed={filter.category === category.id}
                  disabled={!interactive}
                  onClick={() =>
                    update({ category: filter.category === category.id ? null : category.id })
                  }
                >
                  {category.label}
                </FilterChip>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-small text-ink-muted">
          <span className="numeric font-semibold text-steel-900">{results.length}</span>{' '}
          {results.length === 1 ? 'solution' : 'solutions'}
          {active && (
            <>
              {' '}
              of <span className="numeric">{solutions.length}</span>
              {hasQuery && (
                <>
                  {' '}
                  matching “<span className="text-steel-900">{filter.query.trim()}</span>”
                </>
              )}
              {categoryLabel && <> in {categoryLabel}</>}
            </>
          )}
        </p>
        {active && interactive && (
          <button
            type="button"
            onClick={() => change(EMPTY_FILTER)}
            className="fade-in group inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-small font-semibold text-steel-900 transition-colors duration-(--duration-base) hover:bg-steel-50"
          >
            <Icon
              name="reset"
              size={16}
              className="transition-transform duration-(--duration-medium) ease-(--ease-out-expo) group-hover:-rotate-90"
            />
            Reset filters
          </button>
        )}
      </div>

      <h2 className="sr-only">Results</h2>
      {results.length > 0 ? (
        <SolutionGroup>
          <ul
            ref={listRef}
            className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            onClickCapture={onLeave}
          >
            {results.map((solution) => (
              <li key={solution.slug} data-slug={solution.slug}>
                <SolutionCard solution={solution} />
              </li>
            ))}
          </ul>
        </SolutionGroup>
      ) : (
        <div className="state-in mt-4 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center sm:px-12">
          <h3 className="text-h3">No solutions match these filters</h3>
          <p className="mx-auto mt-3 max-w-[34rem] text-body text-ink-muted">
            {hasQuery && categoryLabel
              ? `Nothing in ${categoryLabel} matches “${filter.query.trim()}”. Try clearing one of the filters.`
              : hasQuery
                ? `Nothing matches “${filter.query.trim()}”. Try a broader word, such as “calls” or “documents”.`
                : `There are no solutions in ${categoryLabel ?? 'this capability'} yet.`}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {hasQuery && (
              <button
                type="button"
                onClick={() => update({ query: '' })}
                className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 text-small font-semibold text-steel-900 hover:border-steel-900 hover:bg-steel-50"
              >
                Clear the search
              </button>
            )}
            {filter.category && (
              <button
                type="button"
                onClick={() => update({ category: null })}
                className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 text-small font-semibold text-steel-900 hover:border-steel-900 hover:bg-steel-50"
              >
                Show all capabilities
              </button>
            )}
            <ButtonLink href="/contact/?intent=question" variant="primary">
              Describe your problem to us
            </ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterChip({
  pressed,
  disabled,
  onClick,
  children,
}: {
  pressed: boolean;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-11 items-center rounded-sm border px-4 text-small font-semibold disabled:cursor-default',
        'transition-[background-color,border-color,color,box-shadow,scale] duration-(--duration-fast) enabled:active:scale-[0.96]',
        pressed
          ? 'border-steel-900 bg-steel-900 text-on-action shadow-raise'
          : 'border-line-strong bg-surface text-steel-900 hover:border-steel-900 hover:bg-steel-50',
      )}
    >
      {pressed && <Icon name="check" className="mr-1.5" size={16} />}
      {children}
    </button>
  );
}
