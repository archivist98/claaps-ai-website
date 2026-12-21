'use client';

import { Scenario } from '@/components/ui/Scenario';
import { capabilityScenarios } from '@/content/scenarios';
import type { CapabilityId } from '@/types/solution';
import Link from 'next/link';
import { useId, useRef, useSyncExternalStore, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { VisualImage } from '@/components/ui/VisualImage';
import { ButtonLink } from '@/components/ui/Button';
import type { CSSProperties } from 'react';
import { inSentence } from '@/lib/text';
import type { VisualId } from '@/types/visual';

export interface ExplorerCapability {
  id: CapabilityId;
  name: string;
  short: string;
  label: string;
  accent: string;
  tint: string;
  outcome: string;
  summary: string;
  image: VisualId;
  darkAccent: string;
  goodFit: string[];
  solutions: { slug: string; name: string }[];
}

const PARAM = 'capability';

/*
 * The address is the single source of truth for the selection, read through
 * useSyncExternalStore: the server and first paint show the first capability,
 * then the one named in ?capability= (after a refresh, a shared link or Back).
 */
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('popstate', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('popstate', onChange);
  };
}

const readParam = () => new URLSearchParams(window.location.search).get(PARAM);
const readServerParam = () => null;

function writeParam(id: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, id);
  window.history.replaceState(window.history.state, '', url);
  for (const notify of listeners) notify();
}

/**
 * The seven capabilities as one accessible tab set: arrow keys, Home and End
 * move between tabs, and the panel always matches the selected tab (name,
 * image, outcome and links change together). The choice is kept in the
 * address (?capability=…) with replaceState, so a refresh or coming back from
 * a solution shows the same capability; an unknown value falls back to the first.
 */
export function CapabilityExplorer({ items }: { items: ExplorerCapability[] }) {
  const wanted = useSyncExternalStore(subscribe, readParam, readServerParam);
  const selectedId =
    wanted && items.some((item) => item.id === wanted) ? wanted : (items[0]?.id ?? '');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();

  const select = (id: string, focus = false) => {
    writeParam(id);
    if (focus) tabRefs.current[items.findIndex((item) => item.id === id)]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = items.length - 1;
    const next =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    select(items[next]!.id, true);
  };

  const active = items.find((item) => item.id === selectedId);
  if (!active) return null;
  return (
    <div
      className="explorer"
      style={{ '--local': active.accent, '--night': active.darkAccent } as CSSProperties}
    >
      <div role="tablist" aria-label="Capabilities" className="gallery">
        {items.map((item, index) => {
          const selected = item.id === selectedId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              aria-label={item.label}
              className="discovery"
              style={
                {
                  '--local': item.accent,
                  '--night': item.darkAccent,
                  '--tint': item.tint,
                } as CSSProperties
              }
              id={baseId + '-tab-' + item.id}
              aria-selected={selected}
              aria-controls={baseId + '-panel-' + item.id}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(item.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <VisualImage
                id={item.image}
                inline
                sizes="(min-width:1072px) 160px, (min-width:768px) 23vw, 100px"
              />
              {selected && (
                <span className="chosen" aria-hidden>
                  <Icon name="check" size={18} />
                </span>
              )}
              <span className="gallery-name">{item.label}</span>
            </button>
          );
        })}
      </div>
      <span className="sr-only" aria-live="polite">
        {active.outcome}
      </span>
      {items.map((item) => (
        <div
          key={item.id}
          role="tabpanel"
          id={baseId + '-panel-' + item.id}
          aria-labelledby={baseId + '-tab-' + item.id}
          hidden={item !== active}
          tabIndex={0}
          className="panel-in showcase"
        >
          {item === active && (
            <>
              <Scenario example={capabilityScenarios[item.id]} />
              <div>
                <h3 className="text-h3">{item.name}</h3>
                <p className="mt-2 text-body">{item.outcome}</p>
                <details className="mt-1 text-small">
                  <summary className="cursor-pointer py-2 font-semibold text-steel-900 hover:underline">
                    Where it fits
                  </summary>
                  <p className="mb-2">{item.summary}</p>
                  <ul className="mb-3 list-disc pl-5">
                    {item.goodFit.map((fit) => (
                      <li key={fit}>{fit}</li>
                    ))}
                  </ul>
                </details>
                <ButtonLink
                  href={'/capabilities/' + item.id + '/'}
                  wrap
                  icon="arrow-right"
                  className="mt-2"
                >
                  How we build {inSentence(item.short)}
                </ButtonLink>
              </div>
              <div className="examples">
                <p className="eyebrow">Example solutions</p>
                {item.solutions.length ? (
                  <ul>
                    {item.solutions.map((solution) => (
                      <li key={solution.slug}>
                        <Link
                          href={'/ai-solutions/' + solution.slug + '/'}
                          className="flex min-h-11 items-center justify-between gap-2 border-b border-line py-2 text-small font-semibold text-steel-900 hover:underline"
                        >
                          {solution.name}
                          <Icon name="arrow-right" className="shrink-0" size={16} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Link href="/contact/?intent=question" className="underline">
                    Ask us about it
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
