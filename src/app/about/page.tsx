import type { Metadata } from 'next';
import Link from 'next/link';
import { FinalCta } from '@/components/home/FinalCta';
import { TechnologyGroups } from '@/components/home/TechnologyGroups';
import { PageIntro } from '@/components/layout/PageIntro';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { contactHref, demoHref, site } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'About CLAAPS',
  description:
    'CLAAPS Technology & Services builds practical AI systems with the source behind every answer and people in charge of the decisions that matter.',
  path: '/about/',
});

const audiences = [
  {
    title: 'Business leaders',
    detail: 'Deciding where AI is worth adopting and what it should achieve.',
  },
  {
    title: 'Operations and service teams',
    detail: 'Looking for help with the questions, calls and documents they handle every day.',
  },
  {
    title: 'Technology leads',
    detail: 'Who need to know how a system works, what it connects to and where its limits are.',
  },
];

const disciplines = [
  'AI and machine learning engineering',
  'Data engineering and integration',
  'Software and systems integration',
  'Service and interface design',
  'Evaluation and quality assurance',
];

export default function AboutPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Home', href: '/' }, { label: 'About' }]}
        title="About CLAAPS"
        lead={`${site.company} builds practical AI systems for the work organisations already do, with the source behind every answer and people in charge of the decisions that matter.`}
      />

      <Container className="grid gap-14 py-14 lg:grid-cols-12 lg:gap-12 lg:py-20">
        <section aria-labelledby="what-we-do-title" className="lg:col-span-7">
          <h2 id="what-we-do-title" className="text-h2">
            What we do
          </h2>
          <div className="prose-copy mt-5 max-w-[40rem] text-body">
            <p>
              CLAAPS is a technology company with a dedicated focus on artificial intelligence. We
              design, build and support AI systems that take on specific tasks: answering questions
              from approved documents, routing calls and requests, reviewing documents and
              forecasting demand.
            </p>
            <p>
              Every system we build is meant for daily use, not a demonstration. That means testing
              on your own material, showing where answers come from and agreeing in advance when a
              person takes over.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            <Link
              href="/ai-solutions/"
              className="inline-flex min-h-11 items-center text-small font-semibold text-steel-900 underline underline-offset-4"
            >
              Browse AI solutions
            </Link>
            <Link
              href="/capabilities/"
              className="inline-flex min-h-11 items-center text-small font-semibold text-steel-900 underline underline-offset-4"
            >
              See our capabilities
            </Link>
            <Link
              href="/approach/"
              className="inline-flex min-h-11 items-center text-small font-semibold text-steel-900 underline underline-offset-4"
            >
              Read how we deliver
            </Link>
          </div>
        </section>

        <section aria-labelledby="disciplines-title" className="lg:col-span-5">
          <div className="rounded-xl border border-line bg-paper p-6 sm:p-8">
            <h2 id="disciplines-title" className="text-h4 tracking-[-0.015em]">
              The disciplines on our projects
            </h2>
            <ul className="mt-4 grid gap-3">
              {disciplines.map((item) => (
                <li key={item} className="flex gap-3 text-small text-ink">
                  <span
                    aria-hidden
                    className="mt-[0.5em] size-2 shrink-0 rounded-full bg-steel-900"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="who-title" className="border-t border-line pt-12 lg:col-span-12">
          <h2 id="who-title" className="text-h2">
            Who we work with
          </h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {audiences.map((audience) => (
              <li key={audience.title} data-rise className="border-t-2 border-steel-900 pt-4">
                <h3 className="text-h4 tracking-[-0.015em]">{audience.title}</h3>
                <p className="mt-2 text-small text-ink-muted">{audience.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="reach-title"
          className="border-t border-line pt-12 lg:col-span-12"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-[40rem]">
              <h2 id="reach-title" className="text-h2">
                How to reach us
              </h2>
              <p className="mt-3 text-body text-ink-muted">
                Use our enquiry form to request a demo or ask a question. Tell us which solution
                interests you, or describe the task you have in mind.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={demoHref} icon="arrow-right">
                Request a Demo
              </ButtonLink>
              <ButtonLink href={contactHref} variant="secondary">
                Talk to Our Team
              </ButtonLink>
            </div>
          </div>
        </section>
      </Container>

      <TechnologyGroups />
      <FinalCta />
    </>
  );
}
