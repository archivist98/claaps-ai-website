import { Scenario } from '@/components/ui/Scenario';
import { capabilityScenarios } from '@/content/scenarios';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FinalCta } from '@/components/home/FinalCta';
import { PageIntro } from '@/components/layout/PageIntro';
import { SolutionCard, SolutionGroup } from '@/components/solutions/SolutionCard';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Icon, type IconName } from '@/components/ui/Icon';
import { VisualImage } from '@/components/ui/VisualImage';
import { capabilities, getCapability } from '@/content/capabilities';
import { getSolutionsForCapability } from '@/content/registry';
import { visualNote } from '@/content/visuals';
import { toSummary } from '@/lib/catalogue';
import { pageMetadata } from '@/lib/metadata';
import { inSentence } from '@/lib/text';

interface CapabilityPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return capabilities.map((capability) => ({ slug: capability.id }));
}

export async function generateMetadata({ params }: CapabilityPageProps): Promise<Metadata> {
  const { slug } = await params;
  const capability = getCapability(slug);
  if (!capability) return {};
  return pageMetadata({
    title: capability.name,
    description: capability.summary,
    path: `/capabilities/${capability.id}/`,
  });
}

export default async function CapabilityPage({ params }: CapabilityPageProps) {
  const { slug } = await params;
  const capability = getCapability(slug);
  if (!capability) notFound();
  const examples = getSolutionsForCapability(capability.id);
  const others = capabilities.filter((item) => item.id !== capability.id);

  const columns: { title: string; items: string[]; icon: IconName; tone: string }[] = [
    { title: 'Where it fits', items: capability.goodFit, icon: 'check', tone: 'text-steel-900' },
    {
      title: 'How we build it',
      items: capability.howWeBuild,
      icon: 'layers',
      tone: 'text-steel-900',
    },
    { title: 'What to plan for', items: capability.watchFor, icon: 'flag', tone: 'text-red-700' },
  ];

  return (
    <>
      <PageIntro
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Capabilities', href: '/capabilities/' },
          { label: capability.short },
        ]}
        eyebrow="Capability"
        title={capability.name}
        lead={capability.outcome}
        aside={
          <figure className="m-0">
            <VisualImage
              id={capability.image}
              priority
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 45vw, 92vw"
              className="rounded-xl border border-line shadow-float"
            />
            <figcaption className="mt-3 text-caption text-ink-muted">
              {visualNote(capability.image)}.
            </figcaption>
          </figure>
        }
      >
        <p className="max-w-[36rem] text-body text-ink-muted">{capability.summary}</p>
      </PageIntro>

      <Container className="grid gap-8 py-8 lg:grid-cols-12 lg:gap-10 lg:py-10">
        <section aria-labelledby="what-title" className="lg:col-span-7">
          <h2 id="what-title" className="text-h2">
            What it is
          </h2>
          <div className="prose-copy mt-5 max-w-[40rem] text-body">
            {capability.explainer.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
        <aside aria-label="Next steps" className="grid content-start gap-4 lg:col-span-5">
          <Scenario example={capabilityScenarios[capability.id]} />
          <div className="rounded-xl border border-line bg-paper p-6">
            <p className="font-display text-h4 font-semibold [font-stretch:108%] text-steel-900">
              Have a task that fits?
            </p>
            <p className="mt-2 text-small text-ink-muted">
              Tell us what your team does today. We’ll show how {inSentence(capability.short)} could
              help and what it would need.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/contact/?intent=demo" size="md" icon="arrow-right">
                Request a Demo
              </ButtonLink>
              <ButtonLink href="/contact/?intent=question" size="md" variant="secondary">
                Ask a question
              </ButtonLink>
            </div>
          </div>
        </aside>

        <div className="grid gap-5 md:grid-cols-3 lg:col-span-12">
          {columns.map((column) => (
            <section
              key={column.title}
              aria-labelledby={`${column.icon}-col-title`}
              className="rounded-xl border border-line bg-surface p-6"
            >
              <h2
                id={`${column.icon}-col-title`}
                className="flex items-center gap-2 text-h4 tracking-[-0.015em]"
              >
                <Icon name={column.icon} size={18} className={column.tone} />
                {column.title}
              </h2>
              <ul className="mt-4 grid gap-3">
                {column.items.map((item) => (
                  <li key={item} className="flex gap-3 text-small text-ink">
                    <span
                      aria-hidden
                      className="mt-[0.5em] size-1.5 shrink-0 rounded-full bg-steel-700"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Container>

      {examples.length > 0 && (
        <section
          aria-labelledby="examples-title"
          className="border-t border-line bg-paper py-8 lg:py-10"
        >
          <Container>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="examples-title" className="text-h2">
                Examples that use {inSentence(capability.short)}
              </h2>
              <Link
                href={`/ai-solutions/?category=${capability.id}`}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-small font-semibold whitespace-nowrap text-steel-900 underline underline-offset-4"
              >
                See them in the catalogue
              </Link>
            </div>
            <SolutionGroup>
              <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {examples.map((solution) => (
                  <li key={solution.slug} data-rise>
                    <SolutionCard solution={toSummary(solution)} />
                  </li>
                ))}
              </ul>
            </SolutionGroup>
          </Container>
        </section>
      )}

      <section aria-labelledby="other-title" className="border-t border-line py-14">
        <Container>
          <h2 id="other-title" className="text-h4 tracking-[-0.015em]">
            Other capabilities
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/capabilities/${item.id}/`}
                  className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-surface px-4 text-small font-semibold text-steel-900 hover:border-steel-900 hover:bg-steel-50"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <FinalCta />
    </>
  );
}
