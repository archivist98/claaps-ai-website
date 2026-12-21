'use client';

import { useSearchParams } from 'next/navigation';
import { useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import {
  FIELD_ORDER,
  GENERAL_INTEREST,
  LIMITS,
  emptyEnquiry,
  validateEnquiry,
  validateField,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryInput,
  type EnquiryType,
} from '@/lib/validation/enquiry';

export interface EnquirySolution {
  slug: string;
  name: string;
}

interface EnquiryFormProps {
  solutions: EnquirySolution[];
  initialType?: EnquiryType;
  initialSolution?: string;
}

const noopSubscribe = () => () => {};

/** Reads the entry point (`?intent=` and `?solution=`) and starts a fresh form for it. */
export function EnquiryFromUrl({ solutions }: { solutions: EnquirySolution[] }) {
  const params = useSearchParams();
  const type: EnquiryType = params.get('intent') === 'demo' ? 'demo' : 'question';
  const requested = params.get('solution');
  const solution =
    solutions.some((item) => item.slug === requested) && requested ? requested : GENERAL_INTEREST;
  // A new entry point starts a new form; only the solution interest carries over.
  return (
    <EnquiryForm
      key={`${type}:${solution}`}
      solutions={solutions}
      initialType={type}
      initialSolution={solution}
    />
  );
}

export function EnquiryForm({
  solutions,
  initialType = 'question',
  initialSolution = GENERAL_INTEREST,
}: EnquiryFormProps) {
  const ids = {
    form: useId(),
    summary: useId(),
    preview: useId(),
  };
  // The form only works with scripts; until they load, submitting is disabled
  // so nothing can be sent as a plain form submission.
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const [values, setValues] = useState<EnquiryInput>(() =>
    emptyEnquiry(initialType, initialSolution),
  );
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [preview, setPreview] = useState<EnquiryInput | null>(null);
  // After the first switch between form and preview, each view arrives in place.
  const [switched, setSwitched] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLHeadingElement>(null);
  const fieldRefs = useRef<Partial<Record<EnquiryField, HTMLElement | null>>>({});
  const slugs = solutions.map((item) => item.slug);

  function set<K extends EnquiryField>(field: K, value: EnquiryInput[K]) {
    const next = { ...values, [field]: value };
    setValues(next);
    // Once a field has shown an error, re-check it as the visitor corrects it.
    if (errors[field])
      setErrors((current) => ({ ...current, [field]: validateField(field, next, slugs) }));
  }

  function check(field: EnquiryField) {
    const message = validateField(field, values, slugs);
    // On leaving a field, report problems only for fields that have content,
    // so moving through an empty form doesn't fill it with errors.
    if (message && !values[field].trim() && !submitted) return;
    setErrors((current) => ({ ...current, [field]: message }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const result = validateEnquiry(values, slugs);
    setErrors(result.errors);
    if (!result.ok) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    setPreview(result.value);
    setSwitched(true);
    requestAnimationFrame(() => previewRef.current?.focus());
  }

  function edit() {
    setPreview(null);
    setSwitched(true);
    requestAnimationFrame(() => fieldRefs.current.organisation?.focus());
  }

  function clear() {
    setValues(emptyEnquiry(initialType, initialSolution));
    setErrors({});
    setSubmitted(false);
    setPreview(null);
    setSwitched(true);
  }

  const errorList = FIELD_ORDER.filter((field) => errors[field]);
  const solutionName = (slug: string) =>
    slug === GENERAL_INTEREST
      ? 'General enquiry'
      : (solutions.find((item) => item.slug === slug)?.name ?? slug);

  if (preview) {
    return (
      <section
        aria-labelledby={ids.preview}
        className="state-in rounded-xl border border-line bg-surface shadow-raise"
      >
        <div className="border-b border-line px-6 py-5 sm:px-8">
          <h2
            id={ids.preview}
            ref={previewRef}
            tabIndex={-1}
            className="text-h3 focus:outline-none"
          >
            Preview of your request
          </h2>
          <p className="mt-3 flex gap-2.5 rounded-lg border border-line bg-paper p-3.5 text-small text-ink">
            <Icon name="info" size={18} className="mt-0.5 shrink-0 text-steel-900" />
            <span>
              <span className="font-semibold text-steel-900">Nothing has been sent. </span>
              This review version doesn’t deliver enquiries, and nothing you entered has been
              stored. You can still edit the request below.
            </span>
          </p>
        </div>
        <dl className="grid gap-5 px-6 py-6 text-small sm:grid-cols-2 sm:px-8">
          <PreviewItem label="Request">
            {preview.type === 'demo' ? 'Request a demo' : 'Ask a question'}
          </PreviewItem>
          <PreviewItem label="Solution of interest">{solutionName(preview.solution)}</PreviewItem>
          <PreviewItem label="Organisation">{preview.organisation}</PreviewItem>
          <PreviewItem label="Work email">{preview.email}</PreviewItem>
          <PreviewItem label="Message" wide>
            <span className="whitespace-pre-line">{preview.message}</span>
          </PreviewItem>
        </dl>
        <div className="flex flex-wrap gap-3 border-t border-line px-6 py-5 sm:px-8">
          <Button onClick={edit} icon="pencil">
            Edit request
          </Button>
          <Button onClick={clear} variant="secondary">
            Clear and start again
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form
      id={ids.form}
      noValidate
      onSubmit={submit}
      aria-describedby={`${ids.form}-notice`}
      className={cn(
        'rounded-xl border border-line bg-surface shadow-raise',
        switched && 'state-in',
      )}
    >
      <div
        id={`${ids.form}-notice`}
        className="flex gap-3 border-b border-line bg-paper px-6 py-4 text-small text-ink sm:px-8"
      >
        <Icon name="info" size={18} className="mt-0.5 shrink-0 text-steel-900" />
        <p>
          <span className="font-semibold text-steel-900">Nothing is sent from this page. </span>
          Use fictional details and leave out confidential information.
        </p>
      </div>

      <div className="grid gap-6 px-6 py-7 sm:px-8">
        {submitted && errorList.length > 0 && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            role="alert"
            aria-labelledby={ids.summary}
            className="state-in rounded-lg border-2 border-red-600 bg-red-50 p-4 focus:outline-none"
          >
            <h2 id={ids.summary} className="text-h4 text-red-700">
              {errorList.length === 1
                ? 'There is 1 problem'
                : `There are ${errorList.length} problems`}{' '}
              with your request
            </h2>
            <ul className="mt-2 grid gap-1 text-small">
              {errorList.map((field) => (
                <li key={field}>
                  <a
                    href={`#${ids.form}-${field}`}
                    onClick={(event) => {
                      event.preventDefault();
                      fieldRefs.current[field]?.focus();
                    }}
                    className="font-semibold text-red-700 underline underline-offset-4"
                  >
                    {errors[field]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <fieldset>
          <legend className="text-small font-semibold text-steel-900">
            What would you like to do?
          </legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(
              [
                { value: 'demo', label: 'Request a demo' },
                { value: 'question', label: 'Ask a question' },
              ] as const
            ).map((option, index) => (
              <label
                key={option.value}
                className={cn(
                  'flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 text-small transition-colors',
                  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-red-600',
                  values.type === option.value
                    ? 'border-steel-900 bg-steel-50 font-semibold text-steel-900'
                    : 'border-line-strong hover:border-steel-900',
                )}
              >
                <input
                  type="radio"
                  name={`${ids.form}-type`}
                  id={index === 0 ? `${ids.form}-type` : undefined}
                  value={option.value}
                  checked={values.type === option.value}
                  onChange={() => set('type', option.value)}
                  ref={index === 0 ? (el) => void (fieldRefs.current.type = el) : undefined}
                  className="size-4 accent-steel-900 focus-visible:outline-none"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <Field
          id={`${ids.form}-solution`}
          label="Solution of interest"
          hint="Carried over from the page you came from. You can change it."
          error={errors.solution}
        >
          {(describedBy) => (
            <select
              id={`${ids.form}-solution`}
              value={values.solution}
              onChange={(event) => set('solution', event.target.value)}
              aria-describedby={describedBy}
              aria-invalid={Boolean(errors.solution)}
              ref={(el) => void (fieldRefs.current.solution = el)}
              className={inputClass(Boolean(errors.solution))}
            >
              <option value={GENERAL_INTEREST}>General enquiry</option>
              {solutions.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </Field>

        <Field
          id={`${ids.form}-organisation`}
          label="Organisation"
          required
          error={errors.organisation}
        >
          {(describedBy) => (
            <input
              id={`${ids.form}-organisation`}
              type="text"
              autoComplete="organization"
              value={values.organisation}
              maxLength={LIMITS.organisation + 20}
              onChange={(event) => set('organisation', event.target.value)}
              onBlur={() => check('organisation')}
              aria-describedby={describedBy}
              aria-invalid={Boolean(errors.organisation)}
              aria-required
              ref={(el) => void (fieldRefs.current.organisation = el)}
              className={inputClass(Boolean(errors.organisation))}
            />
          )}
        </Field>

        <Field
          id={`${ids.form}-email`}
          label="Work email"
          required
          hint="For example, name@company.com"
          error={errors.email}
        >
          {(describedBy) => (
            <input
              id={`${ids.form}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              value={values.email}
              onChange={(event) => set('email', event.target.value)}
              onBlur={() => check('email')}
              aria-describedby={describedBy}
              aria-invalid={Boolean(errors.email)}
              aria-required
              ref={(el) => void (fieldRefs.current.email = el)}
              className={inputClass(Boolean(errors.email))}
            />
          )}
        </Field>

        <Field
          id={`${ids.form}-message`}
          label="Message"
          required
          hint="What does your team do today, and what would you like to change?"
          error={errors.message}
          footer={
            <span
              className={cn(
                'numeric',
                values.message.length > LIMITS.message && 'font-semibold text-red-700',
              )}
            >
              {values.message.length} / {LIMITS.message}
            </span>
          }
        >
          {(describedBy) => (
            <textarea
              id={`${ids.form}-message`}
              rows={6}
              value={values.message}
              onChange={(event) => set('message', event.target.value)}
              onBlur={() => check('message')}
              aria-describedby={describedBy}
              aria-invalid={Boolean(errors.message)}
              aria-required
              ref={(el) => void (fieldRefs.current.message = el)}
              className={cn(
                inputClass(Boolean(errors.message)),
                'h-auto min-h-36 py-3 leading-relaxed',
              )}
            />
          )}
        </Field>

        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
          <Button type="submit" size="lg" icon="eye" disabled={!ready}>
            Preview request
          </Button>
          <p className="text-small text-ink-muted">
            You’ll see your request before anything else happens.
          </p>
          <noscript>
            <p className="w-full text-small font-semibold text-red-700">
              Turn on JavaScript to preview your request.
            </p>
          </noscript>
        </div>
      </div>
    </form>
  );
}

function inputClass(invalid: boolean) {
  return cn(
    'mt-1.5 block h-12 w-full rounded-lg border bg-surface px-3.5 text-body text-ink transition-colors',
    'focus-visible:outline-2 focus-visible:outline-offset-2',
    invalid
      ? 'border-red-600 focus-visible:outline-red-600'
      : 'border-line-strong hover:border-steel-700',
  );
}

function Field({
  id,
  label,
  required = false,
  hint,
  error,
  footer,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  footer?: ReactNode;
  children: (describedBy: string | undefined) => ReactNode;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="text-small font-semibold text-steel-900">
        {label}
        {required ? (
          <span className="font-normal text-ink-muted"> (required)</span>
        ) : (
          <span className="font-normal text-ink-muted"> (optional)</span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="mt-0.5 text-caption text-ink-muted">
          {hint}
        </p>
      )}
      {children(describedBy)}
      <div className="mt-1.5 flex items-start justify-between gap-4 text-caption text-ink-muted">
        {error ? (
          <p id={errorId} className="fade-in flex items-center gap-1.5 font-semibold text-red-700">
            <Icon name="flag" size={14} />
            {error}
          </p>
        ) : (
          <span />
        )}
        {footer}
      </div>
    </div>
  );
}

function PreviewItem({
  label,
  wide = false,
  children,
}: {
  label: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn(wide && 'sm:col-span-2')}>
      <dt className="text-caption font-semibold text-ink-muted">{label}</dt>
      <dd className="mt-1 text-body break-words text-ink">{children}</dd>
    </div>
  );
}
