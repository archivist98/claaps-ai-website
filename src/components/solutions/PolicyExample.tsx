'use client';

import Link from 'next/link';
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { IllustrativeTag } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import {
  checkedClauseId,
  policyAnswers,
  policyClauses,
  policyQuestions,
  policySource,
  type PolicyQuestionId,
} from '@/content/demos/policy-answer';

/** How long the example checks the handbook after a new question. */
const CHECK_MS = 240;

interface PolicyExampleProps {
  headingLevel?: 'h2' | 'h3';
  /** Link to the full solution. Left out on that page, and when its record is not public. */
  solutionHref?: string;
  className?: string;
}

/**
 * "Show where the answer came from": a scripted, clearly labelled example of a
 * policy assistant. No model is called and nothing is sent. Changing the
 * question clears the previous answer, its source and any hand-over at once;
 * the new answer appears with the clause it rests on.
 */
export function PolicyExample({
  headingLevel = 'h2',
  solutionHref,
  className,
}: PolicyExampleProps) {
  const Heading = headingLevel;
  const [selected, setSelected] = useState<PolicyQuestionId>('unopened');
  const [checking, setChecking] = useState(false);
  const [handover, setHandover] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const titleId = useId();
  const groupName = useId();
  const handoverId = useId();

  const supported = !checking && selected === 'unopened';
  const unsupported = !checking && selected === 'opened';
  const yes = policyAnswers.unopened;
  const no = policyAnswers.opened;

  const choose = useCallback((id: PolicyQuestionId) => {
    setSelected(id);
    setHandover(false);
    window.clearTimeout(timer.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setChecking(false);
      return;
    }
    setChecking(true);
    timer.current = window.setTimeout(() => setChecking(false), CHECK_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        'overflow-hidden rounded-xl border border-line bg-surface shadow-float',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 bg-steel-900 px-4 py-3 text-on-action sm:px-6">
        <Heading id={titleId} className="flex items-center gap-2 text-body text-on-action">
          <Icon name="chat" size={20} /> <span>Policy answer assistant</span>
          <span className="sr-only">Show where the answer came from</span>
        </Heading>
        <IllustrativeTag />
      </div>
      <div className="grid gap-4 px-4 pt-4 pb-1 sm:px-6">
        <fieldset>
          <legend className="font-display text-small font-semibold [font-stretch:106%] text-steel-900">
            Choose a question
          </legend>
          <div className="mt-2.5 grid gap-2">
            {policyQuestions.map((question) => {
              const active = selected === question.id;
              return (
                <label
                  key={question.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-small',
                    'transition-[background-color,border-color,color,scale] duration-(--duration-fast) active:scale-[0.99]',
                    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-red-600',
                    active
                      ? 'border-steel-900 bg-steel-50 text-steel-900'
                      : 'border-line-strong text-ink hover:border-line-strong hover:bg-paper',
                  )}
                >
                  <input
                    type="radio"
                    name={groupName}
                    value={question.id}
                    checked={active}
                    onChange={() => choose(question.id)}
                    className="mt-1 size-4 shrink-0 accent-steel-900 focus-visible:outline-none"
                  />
                  <span className={cn(active && 'font-semibold')}>{question.text}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="border-l-[3px] border-steel-900 pl-4">
          <div aria-live="polite" aria-busy={checking} className="min-h-24">
            {checking && (
              <div className="fade-in pt-1">
                <p className="text-small text-ink-muted">Checking the returns handbook…</p>
                <div aria-hidden className="mt-3 h-1 w-3/5 overflow-hidden rounded-full bg-mist">
                  <span
                    className="progress-fill block h-full rounded-full bg-steel-700"
                    style={{ '--progress-duration': `${CHECK_MS}ms` } as CSSProperties}
                  />
                </div>
              </div>
            )}
            {supported && (
              <div key="supported" className="state-in">
                <p className="font-display text-[1.13rem] leading-snug font-semibold [font-stretch:106%] text-steel-900">
                  {yes.answer}
                </p>
                <p className="mt-1.5 text-small text-ink-muted">{yes.reason}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-caption font-semibold text-ink">
                  <Icon name="document" size={14} />
                  {yes.source}
                </p>
              </div>
            )}
            {unsupported && (
              <div key="handover" className="state-in">
                <p className="font-display text-[1.13rem] leading-snug font-semibold [font-stretch:106%] text-steel-900">
                  {no.answer}
                </p>
                <p className="mt-1.5 text-small text-ink-muted">{no.reason}</p>
                <button
                  type="button"
                  aria-expanded={handover}
                  aria-controls={handoverId}
                  onClick={() => setHandover((value) => !value)}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-steel-900 px-4 text-small font-semibold text-steel-900 transition-[background-color,scale] duration-(--duration-fast) hover:bg-steel-50 active:scale-[0.97]"
                >
                  <Icon name="person" size={16} />
                  {handover ? no.handoverHide : no.handoverAction}
                </button>
              </div>
            )}
          </div>

          <div id={handoverId} hidden={!(unsupported && handover)} className="expand-in">
            <div>
              {unsupported && handover && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3.5 text-small">
                  <p className="flex items-center gap-1.5 font-semibold text-steel-900">
                    <Icon name="person" size={15} className="text-red-700" />
                    Person
                  </p>
                  <p className="mt-1.5 font-semibold text-steel-900">{no.handoverTitle}</p>
                  <p className="mt-1 text-ink-muted">{no.handoverDetail}</p>
                  <p className="mt-2 text-caption text-ink-muted">{no.handoverNote}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <details className="border-t border-line">
          <summary className="cursor-pointer py-2.5 text-small font-semibold text-steel-900 hover:underline">
            Read the {policySource.title} ({policySource.note})
          </summary>
          <ol
            className="mt-2.5 grid gap-1 rounded-lg border border-line bg-paper p-1.5"
            aria-busy={checking}
          >
            {policyClauses.map((clause) => {
              const checked = clause.id === checkedClauseId;
              return (
                <li
                  key={checked ? `${clause.id}-${selected}-${checking}` : clause.id}
                  className={cn(
                    'grid grid-cols-[2.25rem_1fr] gap-x-2 rounded-md px-2.5 py-2 text-small transition-[background-color,box-shadow,opacity] duration-(--duration-base)',
                    checked &&
                      supported &&
                      'bg-surface shadow-[inset_3px_0_0_var(--color-red-600)]',
                    checked &&
                      unsupported &&
                      'bg-surface outline-1 outline-line-strong outline-dashed',
                  )}
                >
                  <span className="numeric font-semibold text-ink-muted">{clause.ref}</span>
                  <span>
                    <span className="font-semibold text-steel-900">{clause.title}. </span>
                    {checked && supported ? (
                      <mark className="rounded-[3px] bg-steel-100 px-0.5 text-ink">
                        {clause.text}
                      </mark>
                    ) : (
                      <span className="text-ink-muted">{clause.text}</span>
                    )}
                    {checked && supported && (
                      <span className="sr-only"> (supports the answer)</span>
                    )}
                    {checked && unsupported && (
                      <span className="fade-in mt-1 flex items-center gap-1.5 text-caption font-semibold text-red-700">
                        <Icon name="flag" size={14} />
                        {no.flag}
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        </details>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 border-t border-line px-4 py-1.5 sm:px-6">
        <p className="text-caption text-ink-muted">Scripted example. No data leaves this page.</p>
        {solutionHref && (
          <Link
            href={solutionHref}
            className="inline-flex min-h-10 items-center gap-2 text-small font-semibold text-steel-900 hover:underline"
          >
            Open the full solution <Icon name="arrow-right" size={16} />
          </Link>
        )}
      </div>
    </section>
  );
}
