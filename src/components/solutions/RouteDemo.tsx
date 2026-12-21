'use client';

import { Fragment, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { IllustrativeTag } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import type { RouteScenario } from '@/types/solution';

interface RouteDemoProps {
  title: string;
  inputLabel: string;
  scenarios: RouteScenario[];
  headingLevel?: 'h2' | 'h3';
}

const CHECK_MS = 240;

const STATUS = {
  pass: { icon: 'check', className: 'bg-steel-900 text-on-action', label: 'Passed' },
  flag: { icon: 'alert', className: 'bg-red-600 text-on-action', label: 'Flagged' },
  info: { icon: 'info', className: 'bg-mist text-steel-900', label: 'Noted' },
} as const;

/**
 * A scripted, labelled example: choose an input, see what is checked and
 * where it goes. Checks and result always change together; the previous
 * result is cleared at once and the new one appears after a short check.
 * Nothing is sent anywhere.
 */
export function RouteDemo({ title, inputLabel, scenarios, headingLevel = 'h3' }: RouteDemoProps) {
  const [selectedId, setSelectedId] = useState(scenarios[0]?.id ?? '');
  const [checking, setChecking] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const titleId = useId();
  const group = useId();
  const Heading = headingLevel;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const scenario = scenarios.find((item) => item.id === selectedId) ?? scenarios[0];
  if (!scenario) return null;
  const person = scenario.result.outcome === 'person';

  function choose(id: string) {
    setSelectedId(id);
    window.clearTimeout(timer.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setChecking(false);
      return;
    }
    setChecking(true);
    timer.current = window.setTimeout(() => setChecking(false), CHECK_MS);
  }

  const stages = [
    {
      key: 'input',
      title: inputLabel,
      body: (
        <figure
          key={scenario.id}
          className="state-in m-0 rounded-lg border border-line bg-paper p-4"
        >
          <figcaption className="eyebrow">{scenario.input.heading}</figcaption>
          <blockquote className="mt-2 text-body text-ink">{scenario.input.body}</blockquote>
        </figure>
      ),
    },
    {
      key: 'checks',
      title: 'What the system checks',
      body: (
        <ul className="grid gap-2" aria-busy={checking}>
          {scenario.checks.map((check) => {
            const status = STATUS[check.status];
            return (
              <li
                key={`${scenario.id}-${check.label}`}
                className="flex items-start gap-3 rounded-lg border border-line bg-surface p-3"
              >
                {checking ? (
                  <span className="mt-0.5 inline-flex size-6 shrink-0 rounded-full border-2 border-line-strong bg-surface">
                    <span className="sr-only">Checking</span>
                  </span>
                ) : (
                  <span
                    className={cn(
                      'fade-in mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full',
                      status.className,
                    )}
                  >
                    <Icon name={status.icon} size={14} label={status.label} />
                  </span>
                )}
                <span className="text-small">
                  <span className="block font-semibold text-steel-900">{check.label}</span>
                  {checking ? (
                    <span aria-hidden className="mt-1.5 block h-2.5 w-28 rounded-full bg-mist" />
                  ) : (
                    <span className="fade-in text-ink-muted">{check.value}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      ),
    },
    {
      key: 'result',
      title: 'Where it goes',
      body: (
        <div aria-live="polite" aria-busy={checking}>
          {checking ? (
            <div className="fade-in rounded-lg border border-dashed border-line-strong p-4">
              <p className="text-small text-ink-muted">Checking against the routing rules…</p>
              <div aria-hidden className="mt-3 h-1 w-3/5 overflow-hidden rounded-full bg-mist">
                <span
                  className="progress-fill block h-full rounded-full bg-steel-700"
                  style={{ '--progress-duration': `${CHECK_MS}ms` } as CSSProperties}
                />
              </div>
            </div>
          ) : (
            <div
              key={scenario.id}
              className={cn(
                'state-in rounded-lg border p-4',
                person ? 'border-red-200 bg-red-50' : 'border-steel-100 bg-steel-50',
              )}
            >
              <p
                className={cn(
                  'inline-flex items-center gap-1.5 text-caption font-semibold',
                  person ? 'text-red-700' : 'text-steel-800',
                )}
              >
                <Icon name={person ? 'person' : 'route'} size={15} />
                {person ? 'A person takes over' : 'Routed automatically'}
              </p>
              <p className="mt-2 font-display text-[1.25rem] leading-snug font-semibold [font-stretch:106%] text-steel-900">
                {scenario.result.destination}
              </p>
              <p className="mt-1.5 text-small text-ink-muted">{scenario.result.detail}</p>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <section
      aria-labelledby={titleId}
      className="overflow-hidden rounded-xl border border-line bg-surface shadow-float"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line px-5 py-4 sm:px-6">
        <Heading id={titleId} className="text-h4 tracking-[-0.015em]">
          {title}
        </Heading>
        <IllustrativeTag />
      </div>

      <fieldset className="border-b border-line bg-paper px-5 py-4 sm:px-6">
        <legend className="sr-only">Choose an example</legend>
        <div className="flex flex-wrap gap-2">
          {scenarios.map((item) => {
            const active = item.id === scenario.id;
            return (
              <label
                key={item.id}
                className={cn(
                  'inline-flex min-h-11 cursor-pointer items-center rounded-sm border px-4 text-small font-semibold',
                  'transition-[background-color,border-color,color,scale] duration-(--duration-fast) active:scale-[0.97]',
                  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-red-600',
                  active
                    ? 'border-steel-900 bg-steel-900 text-on-action'
                    : 'border-line-strong bg-surface text-steel-900 hover:border-steel-900 hover:bg-steel-50',
                )}
              >
                <input
                  type="radio"
                  name={group}
                  value={item.id}
                  checked={active}
                  onChange={() => choose(item.id)}
                  className="sr-only"
                />
                {active && <Icon name="check" size={16} className="mr-2 shrink-0" />}
                {item.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <ol className="grid gap-6 px-5 py-6 sm:px-6 lg:grid-cols-[1fr_auto_1.15fr_auto_1fr] lg:gap-4">
        {stages.map((stage, index) => (
          <Fragment key={stage.key}>
            {index > 0 && (
              <li aria-hidden className="hidden items-center pt-8 text-line-strong lg:flex">
                <Icon name="arrow-right" size={20} />
              </li>
            )}
            <li className="min-w-0">
              <p className="font-display text-small font-semibold [font-stretch:106%] text-steel-900">
                <span className="numeric text-ink-muted">{index + 1}. </span>
                {stage.title}
              </p>
              <div className="mt-3">{stage.body}</div>
            </li>
          </Fragment>
        ))}
      </ol>
    </section>
  );
}
