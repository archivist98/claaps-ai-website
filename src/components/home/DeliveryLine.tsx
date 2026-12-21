import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { deliveryExample, deliveryStages } from '@/content/delivery';
import { getSolution } from '@/content/registry';
import { cn } from '@/lib/cn';

interface DeliveryLineProps {
  headingId?: string;
  showAction?: boolean;
  /**
   * Tell the stages through one running example: what CLAAPS does and what
   * the client brings at each stage (the Approach page).
   */
  detailed?: boolean;
}

/** Discover → Deploy & improve: five named stages, each with its purpose. */
export function DeliveryLine({
  headingId = 'delivery-title',
  showAction = true,
  detailed = false,
}: DeliveryLineProps) {
  const example = detailed ? getSolution(deliveryExample.solutionSlug) : undefined;

  return (
    <section aria-labelledby={headingId} className="border-y border-line bg-surface py-10 lg:py-14">
      <Container>
        <SectionHeader
          id={headingId}
          eyebrow="How we deliver"
          title={detailed ? 'One example, five stages' : 'From discovery to deployment'}
          lead={
            detailed ? (
              <>
                Each stage shown through{' '}
                {example ? (
                  <Link
                    href={`/ai-solutions/${example.slug}/`}
                    className="font-semibold text-steel-900 underline underline-offset-4"
                  >
                    a policy answer assistant
                  </Link>
                ) : (
                  'a policy answer assistant'
                )}{' '}
                for a returns team: what we do, and what your team brings.
              </>
            ) : (
              'See what happens at each stage and what your team brings.'
            )
          }
          action={
            showAction ? (
              <ButtonLink href="/approach/" variant="secondary" icon="arrow-right">
                See each stage in detail
              </ButtonLink>
            ) : undefined
          }
        />
        {detailed ? (
          <ol className="mt-12 grid gap-4">
            {deliveryStages.map((stage, index) => (
              <li
                key={stage.id}
                data-rise
                className="grid gap-5 rounded-xl border border-line bg-surface p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] md:gap-8"
              >
                <div className="flex gap-4">
                  <StageNumber index={index} last={index === deliveryStages.length - 1} />
                  <div>
                    <h3 className="text-h4">
                      <span className="sr-only">Stage {index + 1}: </span>
                      {stage.name}
                    </h3>
                    <p className="mt-1.5 text-small text-ink-muted">{stage.purpose}</p>
                  </div>
                </div>
                <dl className="grid gap-4 sm:grid-cols-2 sm:gap-6">
                  <div className="border-t border-line pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
                    <dt className="eyebrow">We</dt>
                    <dd className="mt-1.5 text-small text-ink">{stage.we}</dd>
                  </div>
                  <div className="border-t border-line pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                    <dt className="eyebrow">You bring</dt>
                    <dd className="mt-1.5 text-small text-ink">{stage.you}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        ) : (
          <ol className="mt-12 grid gap-0 lg:grid-cols-5 lg:gap-5">
            {deliveryStages.map((stage, index) => {
              const last = index === deliveryStages.length - 1;
              return (
                <li key={stage.id} data-rise className="relative pb-8 pl-14 lg:pb-0 lg:pl-0">
                  {!last && (
                    <span
                      aria-hidden
                      className="absolute top-11 bottom-0 left-[1.3rem] w-0.5 bg-line lg:top-[1.3rem] lg:right-[-1.25rem] lg:bottom-auto lg:left-12 lg:h-0.5 lg:w-auto"
                    />
                  )}
                  <span className="absolute top-0 left-0 lg:relative">
                    <StageNumber index={index} last={last} />
                  </span>
                  <div className="lg:mt-5">
                    <h3 className="text-h4">
                      <span className="sr-only">Stage {index + 1}: </span>
                      {stage.name}
                    </h3>
                    <p className="mt-1.5 text-small text-ink-muted">{stage.purpose}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </section>
  );
}

function StageNumber({ index, last }: { index: number; last: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        'numeric inline-flex size-11 shrink-0 items-center justify-center rounded-full font-display text-[1.0625rem] font-bold',
        last
          ? 'bg-steel-900 text-on-action'
          : 'border-2 border-steel-900 bg-surface text-steel-900',
      )}
    >
      {index + 1}
    </span>
  );
}
