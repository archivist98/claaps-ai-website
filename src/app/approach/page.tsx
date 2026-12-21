import type { Metadata } from 'next';
import { DeliveryLine } from '@/components/home/DeliveryLine';
import { FinalCta } from '@/components/home/FinalCta';
import { PageIntro } from '@/components/layout/PageIntro';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { approvedCaseStudies } from '@/content/case-studies';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'How we deliver AI',
  description:
    'How CLAAPS delivers AI in five stages, from discovery to deployment, and what your team contributes at each stage.',
  path: '/approach/',
});

const principles = [
  {
    title: 'Define the task first',
    detail: 'We begin with work your team does today and a measure of what better looks like.',
  },
  {
    title: 'Show where answers come from',
    detail:
      'Answers cite their source and decisions record their reasons, so people can check them.',
  },
  {
    title: 'Keep people in charge',
    detail: 'We agree in advance what the system may do alone and when a person takes over.',
  },
  {
    title: 'Test on your own material',
    detail: 'Accuracy is measured on your documents, calls and data before anything goes live.',
  },
  {
    title: 'Plan for change',
    detail:
      'Every system has an owner, monitoring and a way to update it as your policies and data change.',
  },
];

export default function ApproachPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Approach' }]}
        title="How we deliver AI"
        lead="We start with one task your team does today, build the smallest version that can be tested on your own material, and widen use only once it works."
      />

      <DeliveryLine headingId="approach-delivery-title" showAction={false} detailed />

      <section
        aria-labelledby="principles-title"
        className="border-t border-line bg-paper py-10 lg:py-14"
      >
        <Container className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <h2 id="principles-title" className="text-h2 lg:col-span-4">
            What we hold to on every project
          </h2>
          <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {principles.map((principle, index) => (
              <li key={principle.title} data-rise className="border-t border-line-strong pt-5">
                <p className="numeric font-display text-small font-semibold text-red-700">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-1.5 text-h4 tracking-[-0.015em]">{principle.title}</h3>
                <p className="mt-2 text-small text-ink-muted">{principle.detail}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="report-title" className="py-10 lg:py-14">
        <Container className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[44rem]">
            <h2 id="report-title" className="text-h2">
              How we report a project
            </h2>
            <p className="mt-4 text-lead text-ink-muted">
              Every project is written up the same way: the problem, our approach and the result.
              Outcomes are published only with the client’s written approval.
            </p>
          </div>
          <ButtonLink href="/case-studies/" variant="secondary" icon="arrow-right">
            {approvedCaseStudies.length > 0
              ? 'Read our case studies'
              : 'See the reporting structure'}
          </ButtonLink>
        </Container>
      </section>

      <FinalCta />
    </>
  );
}
