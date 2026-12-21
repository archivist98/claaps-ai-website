import Link from 'next/link';
import type { CSSProperties } from 'react';
import { PolicyExample } from '@/components/solutions/PolicyExample';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { publicSolutions } from '@/content/registry';
import { Icon } from '@/components/ui/Icon';
import { contactHref } from '@/content/site';

const step = (n: number) => ({ '--enter-step': n }) as CSSProperties;

export function Hero() {
  // Link the example to its solution only while that record is public.
  const traced = publicSolutions.find((solution) => solution.demo?.kind === 'answer-trace');

  return (
    <section aria-labelledby="hero-title">
      <Container className="grid items-center gap-5 py-7 md:py-9 lg:grid-cols-[1fr_1.06fr] lg:gap-12 xl:gap-16">
        <div>
          <p className="enter eyebrow mb-5 flex items-center gap-3 text-steel-900">
            <span aria-hidden className="h-0.5 w-9 bg-steel-900" />
            Enterprise AI engineering
          </p>
          <h1 id="hero-title" className="enter text-display" style={step(1)}>
            Practical AI. <span className="block text-steel-900">Less manual work.</span>
          </h1>
          <p className="enter mt-5 max-w-[31rem] text-lead text-ink-muted" style={step(2)}>
            CLAAPS builds AI that finds answers in your documents, routes calls and checks requests
            against your rules.
          </p>
          <div
            className="enter mt-6 flex flex-wrap items-center gap-3 max-sm:[&>a]:w-full"
            style={step(3)}
          >
            <ButtonLink href="/ai-solutions/" size="lg" icon="arrow-right">
              Explore AI Solutions
            </ButtonLink>
            <ButtonLink href={contactHref} size="lg" variant="secondary">
              Talk to Our Team
            </ButtonLink>
          </div>
          <Link
            href="#capabilities-title"
            className="enter mt-2 inline-flex min-h-11 items-center gap-2 text-small font-semibold text-steel-900 hover:underline"
            style={step(3)}
          >
            Explore seven capabilities <Icon name="chevron-down" size={16} />
          </Link>
        </div>
        <div className="enter" style={step(2)}>
          <PolicyExample solutionHref={traced ? `/ai-solutions/${traced.slug}/` : undefined} />
        </div>
      </Container>
    </section>
  );
}
