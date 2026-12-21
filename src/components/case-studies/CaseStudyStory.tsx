import Link from 'next/link';
import { Badge, IllustrativeTag } from '@/components/ui/Badge';
import { getSolution } from '@/content/registry';
import type { CaseStudy } from '@/types/case-study';

/** Problem → approach → result, the structure every case study uses. */
export function CaseStudyStory({
  study,
  headingLevel = 'h3',
}: {
  study: CaseStudy;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  const Sub = headingLevel === 'h2' ? 'h3' : 'h4';
  // A withdrawn solution leaves no link behind.
  const related = study.solutionSlug ? getSolution(study.solutionSlug) : undefined;

  return (
    <article
      id={study.slug}
      className="scroll-mt-28 rounded-xl border border-line bg-surface shadow-raise"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-5 sm:px-8">
        <Heading className="text-h4 tracking-[-0.015em]">
          {study.title}
          {study.client && (
            <span className="font-sans font-normal text-ink-muted"> · {study.client}</span>
          )}
        </Heading>
        {study.kind === 'example' ? <IllustrativeTag /> : <Badge tone="navy">Case study</Badge>}
      </header>
      {study.kind === 'approved' && study.approval && study.client && study.visual && (
        <figure className="p-6">
          {/* eslint-disable-next-line @next/next/no-img-element -- approved local asset in static export */}
          <img
            src={study.visual.path}
            alt={study.visual.alt}
            width={study.visual.width}
            height={study.visual.height}
            loading="lazy"
            className="mx-auto max-h-96 w-auto object-contain"
          />
        </figure>
      )}
      <ol className="grid gap-8 px-6 py-8 sm:px-8 lg:grid-cols-3 lg:gap-10">
        <li className="relative pl-7 lg:pl-0 lg:pt-8">
          <span
            aria-hidden
            className="absolute top-1.5 left-0 size-3 rounded-full border-2 border-steel-900 bg-surface lg:top-0"
          />
          <Sub className="font-display text-small font-semibold [font-stretch:108%] text-steel-900">
            The problem
          </Sub>
          <p className="mt-2 text-small text-ink">{study.problem}</p>
        </li>
        <li className="relative pl-7 lg:pl-0 lg:pt-8">
          <span
            aria-hidden
            className="absolute top-1.5 left-0 size-3 rounded-full bg-steel-900 lg:top-0"
          />
          <Sub className="font-display text-small font-semibold [font-stretch:108%] text-steel-900">
            Our approach
          </Sub>
          <ul className="mt-2 grid gap-2">
            {study.approach.map((step) => (
              <li key={step} className="text-small text-ink">
                {step}
              </li>
            ))}
          </ul>
        </li>
        <li className="relative pl-7 lg:pl-0 lg:pt-8">
          <span
            aria-hidden
            className="absolute top-1.5 left-0 size-3 rounded-full bg-red-600 lg:top-0"
          />
          <Sub className="font-display text-small font-semibold [font-stretch:108%] text-steel-900">
            {study.result.heading}
          </Sub>
          <ul className="mt-2 grid gap-2">
            {study.result.points.map((point) => (
              <li key={point} className="text-small text-ink">
                {point}
              </li>
            ))}
          </ul>
          {study.kind === 'example' && (
            <p className="mt-3 text-caption text-ink-muted">
              No results are claimed for this example.
            </p>
          )}
        </li>
      </ol>
      {study.kind === 'approved' && (study.deliveredSolution || study.technologies?.length) ? (
        <div className="border-t border-line px-6 py-4 text-small">
          {study.deliveredSolution && (
            <p>
              <strong>Solution</strong> · {study.deliveredSolution}
            </p>
          )}
          {study.technologies?.length ? (
            <p>
              <strong>Technology</strong> · {study.technologies.join(', ')}
            </p>
          ) : null}
        </div>
      ) : null}
      {related && (
        <footer className="border-t border-line px-6 py-4 sm:px-8">
          <Link
            href={`/ai-solutions/${related.slug}/`}
            className="inline-flex min-h-10 items-center text-small font-semibold text-steel-900 underline underline-offset-4"
          >
            Related solution: {related.name}
          </Link>
        </footer>
      )}
    </article>
  );
}
