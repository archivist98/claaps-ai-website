import { Scenario } from '@/components/ui/Scenario';
import { solutionScenarios } from '@/content/scenarios';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Breadcrumbs } from '@/components/layout/PageIntro';
import { IllustrativeTag, KindBadge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { VisualImage } from '@/components/ui/VisualImage';
import { capabilityLabel } from '@/content/capabilities';
import { visualNote, visuals } from '@/content/visuals';
import { toSummary } from '@/lib/catalogue';
import { cn } from '@/lib/cn';
import type { SolutionRecord } from '@/types/solution';
import { PolicyExample } from './PolicyExample';
import { RouteDemo } from './RouteDemo';
import { SolutionCard, SolutionGroup } from './SolutionCard';

interface SolutionDetailProps {
  solution: SolutionRecord;
  related: SolutionRecord[];
}

const step = (n: number) => ({ '--enter-step': n }) as CSSProperties;

interface Section {
  id: string;
  title: string;
}

/**
 * The one template every solution uses. The overview and the working example
 * come first; problem and solution, capabilities, workflow, safeguards and
 * technology follow, all visible without expanding anything.
 */
export function SolutionDetail({ solution, related }: SolutionDetailProps) {
  const demoHref = `/contact/?intent=demo&solution=${solution.slug}`;
  const discussHref = `/contact/?intent=question&solution=${solution.slug}`;
  const evidence = solution.evidence ?? [];
  const extra = !solution.demo && solutionScenarios[solution.slug];
  const hasDemo = Boolean(solution.demo || extra);

  const sections: Section[] = [
    { id: 'example', title: hasDemo ? 'See it work' : 'How it works' },
    { id: 'problem', title: 'Problem and solution' },
    { id: 'capabilities', title: 'Key capabilities' },
    ...(hasDemo ? [{ id: 'how-it-works', title: 'How it works' }] : []),
    { id: 'safeguards', title: 'Safeguards and limits' },
    { id: 'technology', title: 'Technology' },
    ...(evidence.length ? [{ id: 'results', title: 'Results' }] : []),
    { id: 'demo', title: 'What to ask in a demo' },
  ];

  const workflow = <Workflow steps={solution.workflow} />;

  return (
    <>
      <section aria-labelledby="solution-title" className="border-b border-line bg-paper">
        <Container className="grid gap-7 py-8 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-10">
          <div className="lg:col-span-6">
            <Breadcrumbs
              className="enter"
              items={[
                { label: 'Home', href: '/' },
                { label: 'AI solutions', href: '/ai-solutions/' },
                { label: solution.name },
              ]}
            />
            <h1 id="solution-title" className="enter mt-6 text-h1" style={step(1)}>
              {solution.name}
            </h1>
            <p className="enter mt-5 max-w-[36rem] text-lead text-ink-muted" style={step(2)}>
              {solution.summary}
            </p>
            <p className="enter mt-5 max-w-[36rem] text-small text-ink" style={step(2)}>
              <span className="font-semibold text-steel-900">For: </span>
              {solution.audience}
            </p>
            <ul
              className="enter mt-5 flex flex-wrap items-center gap-1.5"
              style={step(3)}
              aria-label="Capabilities and status"
            >
              {solution.categories.map((id) => (
                <li key={id}>
                  <Link
                    href={`/capabilities/${id}/`}
                    className="inline-flex items-center gap-1 rounded-sm border border-line-strong px-2.5 py-1 text-small text-steel-900 hover:underline"
                  >
                    {capabilityLabel(id)} <Icon name="arrow-right" size={14} />
                  </Link>
                </li>
              ))}
              <li>
                <KindBadge kind={solution.kind} />
              </li>
            </ul>
            <div className="enter mt-8 flex flex-wrap gap-3" style={step(3)}>
              <ButtonLink href={demoHref} size="lg" icon="arrow-right">
                Request a Demo
              </ButtonLink>
              <ButtonLink href={discussHref} size="lg" variant="secondary">
                Discuss a Similar Solution
              </ButtonLink>
            </div>
          </div>
          <figure className="enter m-0 lg:col-span-6" style={step(2)}>
            <VisualImage
              id={solution.visual.image}
              priority
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 92vw"
              className="rounded-xl border border-line shadow-float"
            />
            <figcaption className="mt-3 text-small text-ink-muted">
              {solution.visual.description}
              {visuals[solution.visual.image].origin === 'stock-photo' && (
                <span className="text-caption"> ({visualNote(solution.visual.image)}.)</span>
              )}
            </figcaption>
          </figure>
        </Container>
      </section>

      {solution.kind === 'example' && (
        <div className="border-b border-line bg-surface">
          <Container className="flex gap-3 py-4 text-small text-ink">
            <Icon name="info" size={18} className="mt-0.5 shrink-0 text-steel-900" />
            <p>
              <span className="font-semibold text-steel-900">Illustrative example. </span>
              This scenario uses fictional data. No client deployment or measured results are
              claimed.
            </p>
          </Container>
        </div>
      )}

      <nav aria-label="On this page" className="border-b border-line bg-surface">
        <Container className="flex flex-wrap items-center gap-x-1 gap-y-1 py-3">
          <span className="mr-2 text-caption font-semibold text-ink-muted">On this page</span>
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="inline-flex min-h-9 items-center rounded-full px-3 text-small text-ink-muted transition-colors hover:bg-steel-50 hover:text-steel-900"
            >
              {section.title}
            </a>
          ))}
        </Container>
      </nav>

      <Container className="grid gap-10 py-10 lg:gap-14 lg:py-14">
        <DetailSection
          id="example"
          title={hasDemo ? 'See it work' : 'How it works'}
          lead={
            hasDemo
              ? 'A scripted illustration with fictional content. Choose an input and follow it through. No live system or model is connected. Nothing is sent or approved.'
              : 'What happens to each item, from arrival to the person who decides.'
          }
        >
          {solution.demo?.kind === 'answer-trace' && (
            <div className="max-w-[42rem]">
              <PolicyExample headingLevel="h3" />
            </div>
          )}
          {solution.demo?.kind === 'route' && (
            <RouteDemo
              title={solution.demo.title}
              inputLabel={solution.demo.inputLabel}
              scenarios={solution.demo.scenarios}
            />
          )}
          {extra && (
            <div className="max-w-[42rem]">
              <Scenario example={extra} />
            </div>
          )}
          {!hasDemo && (
            <>
              {workflow}
              <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-small text-ink-muted">
                <IllustrativeTag>No interactive example yet</IllustrativeTag>
                <span>
                  We can walk you through this one on your own documents or data.{' '}
                  <Link
                    href={demoHref}
                    className="font-semibold text-steel-900 underline decoration-line-strong underline-offset-4 hover:decoration-steel-900"
                  >
                    Ask for a walkthrough
                  </Link>
                </span>
              </p>
            </>
          )}
        </DetailSection>

        <DetailSection id="problem" title="Problem and solution">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-line bg-paper p-6">
              <h3 className="eyebrow">The problem</h3>
              <div className="prose-copy mt-3 text-body">
                {solution.problemDetail.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-steel-100 bg-surface p-6 shadow-raise">
              <h3 className="eyebrow text-steel-900">What the solution does</h3>
              <div className="prose-copy mt-3 text-body">
                {solution.solution.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </DetailSection>

        <DetailSection id="capabilities" title="Key capabilities">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {solution.features.map((feature) => (
              <li
                key={feature.title}
                data-rise
                className="rounded-xl border border-line bg-surface p-5"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-steel-50 text-steel-900">
                  <Icon name="check" size={16} />
                </span>
                <h3 className="mt-3 text-h4 tracking-[-0.01em]">{feature.title}</h3>
                <p className="mt-1.5 text-small text-ink-muted">{feature.detail}</p>
              </li>
            ))}
          </ul>
        </DetailSection>

        {hasDemo && (
          <DetailSection id="how-it-works" title="How it works">
            {workflow}
          </DetailSection>
        )}

        <DetailSection id="safeguards" title="Safeguards and limits">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-red-200 bg-red-50 p-6">
              <h3 className="flex items-center gap-2 text-h4 tracking-[-0.015em]">
                <Icon name="person" size={20} className="text-red-700" />
                When a person takes over
              </h3>
              <BulletList items={solution.handover} tone="red" />
            </div>
            <div id="limits" className="scroll-mt-28 rounded-xl border border-line bg-surface p-6">
              <h3 className="flex items-center gap-2 text-h4 tracking-[-0.015em]">
                <Icon name="flag" size={20} className="text-steel-900" />
                Limits to plan for
              </h3>
              <BulletList items={solution.limits} tone="navy" />
            </div>
          </div>
        </DetailSection>

        <DetailSection
          id="technology"
          title="Technology"
          lead={
            solution.kind === 'example'
              ? 'The building blocks this example would use. Specific products are chosen for each project; none implies a partnership.'
              : 'The building blocks this solution uses. Specific products are chosen for each project; none implies a partnership.'
          }
        >
          <ul className="flex flex-wrap gap-2">
            {solution.buildingBlocks.map((block) => (
              <li
                key={block}
                className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-4 text-small text-ink"
              >
                {block}
              </li>
            ))}
          </ul>
          {solution.kind === 'example' && (
            <p className="mt-4 text-small text-ink-muted">
              Integration and deployment options depend on your systems, access controls and hosting
              requirements. None are confirmed for this example.
            </p>
          )}
        </DetailSection>

        {evidence.length > 0 && (
          <DetailSection id="results" title="Results">
            <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {evidence.map((item) => (
                <div key={item.label} className="border-t-2 border-steel-900 pt-4">
                  <dt className="text-small text-ink-muted">{item.label}</dt>
                  <dd className="numeric mt-1 font-display text-h2 text-steel-900">{item.value}</dd>
                  <dd className="mt-2 text-caption text-ink-muted">Source: {item.source}</dd>
                </div>
              ))}
            </dl>
          </DetailSection>
        )}

        <section aria-labelledby="demo-title" id="demo" className="scroll-mt-28">
          <div className="grid gap-8 rounded-xl bg-steel-950 p-5 text-on-dark sm:p-10 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:gap-12">
            <div>
              <h2 id="demo-title" className="text-h3 text-on-dark">
                What to ask for in a demo
              </h2>
              <ul className="mt-5 grid gap-3">
                {solution.demoAsks.map((ask) => (
                  <li key={ask} className="flex gap-3 text-body text-on-dark">
                    <span
                      aria-hidden
                      className="mt-[0.55em] size-2 shrink-0 rounded-full bg-on-action"
                    />
                    {ask}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-3 sm:flex sm:flex-wrap lg:grid">
              <ButtonLink href={demoHref} variant="on-dark" size="lg" icon="arrow-right" wrap>
                Request a Demo
              </ButtonLink>
              <ButtonLink href={discussHref} variant="on-dark-outline" size="lg" wrap>
                Discuss a Similar Solution
              </ButtonLink>
            </div>
          </div>
        </section>
      </Container>

      {related.length > 0 && (
        <section
          aria-labelledby="related-title"
          className="border-t border-line bg-paper py-10 lg:py-14"
        >
          <Container>
            <h2 id="related-title" className="text-h2">
              Related solutions
            </h2>
            <SolutionGroup>
              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <li key={item.slug} data-rise>
                    <SolutionCard solution={toSummary(item)} />
                  </li>
                ))}
              </ul>
            </SolutionGroup>
          </Container>
        </section>
      )}
    </>
  );
}

function Workflow({ steps }: { steps: SolutionRecord['workflow'] }) {
  return (
    <ol
      className="grid gap-4 md:[grid-template-columns:repeat(var(--steps),minmax(0,1fr))]"
      style={{ '--steps': steps.length } as CSSProperties}
    >
      {steps.map((item, index) => {
        const last = index === steps.length - 1;
        return (
          <li
            key={item.title}
            data-rise
            className="relative rounded-xl border border-line bg-surface p-5"
          >
            <span
              aria-hidden
              className={cn(
                'numeric inline-flex size-8 items-center justify-center rounded-full text-small font-semibold',
                last ? 'bg-red-600 text-on-action' : 'bg-steel-900 text-on-action',
              )}
            >
              {index + 1}
            </span>
            <h3 className="mt-3 text-h4 tracking-[-0.015em]">
              <span className="sr-only">Step {index + 1}: </span>
              {item.title}
            </h3>
            <p className="mt-1.5 text-small text-ink-muted">{item.detail}</p>
          </li>
        );
      })}
    </ol>
  );
}

function DetailSection({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`} id={id} className="scroll-mt-28">
      <h2 id={`${id}-title`} className="text-h2">
        {title}
      </h2>
      {lead && <p className="mt-3 max-w-[44rem] text-body text-ink-muted">{lead}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

function BulletList({ items, tone }: { items: string[]; tone: 'red' | 'navy' }) {
  return (
    <ul className="mt-4 grid gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-small text-ink">
          <span
            aria-hidden
            className={cn(
              'mt-[0.5em] size-2 shrink-0 rounded-full',
              tone === 'red' ? 'bg-red-600' : 'bg-steel-700',
            )}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
