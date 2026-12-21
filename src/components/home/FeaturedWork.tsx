import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { approvedCaseStudies, reviewPlaceholders } from '@/content/case-studies';

/** How every case study is written up, shown while none is approved. */
const reportSteps = [
  {
    title: 'The problem',
    detail: 'The task, who did it before and what it cost them in time or quality.',
  },
  {
    title: 'Our approach',
    detail: 'What we built, what it connects to and where people stay in charge.',
  },
  {
    title: 'The result',
    detail: 'Outcomes the client has measured and approved for publication. Nothing estimated.',
  },
];

/**
 * Featured approved work. Shows approved case studies when there are any; until
 * then it says so plainly and points to how a project is reported. Review-only
 * placeholders appear only in a build made with CLAAPS_REVIEW_PLACEHOLDERS=show.
 */
export function FeaturedWork() {
  const approved = approvedCaseStudies.slice(0, 3);

  return (
    <section aria-labelledby="work-title" className="border-t border-line bg-paper py-10 lg:py-14">
      <Container>
        <SectionHeader
          id="work-title"
          eyebrow="Our work"
          title={
            approved.length > 0
              ? 'Client work, approved for publication'
              : 'What goes into a case study'
          }
          lead={
            approved.length > 0
              ? 'Each study names the client and the result they approved.'
              : 'No case studies are published yet. Each project needs written client approval before we share the work and its results.'
          }
          action={
            <ButtonLink href="/case-studies/" variant="secondary" icon="arrow-right">
              {approved.length > 0 ? 'All case studies' : 'How we report a project'}
            </ButtonLink>
          }
        />

        {approved.length === 0 && (
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {reportSteps.map((item, index) => (
              <li
                key={item.title}
                data-rise
                className="rounded-xl border border-line bg-surface p-5"
              >
                <p className="numeric text-caption font-semibold text-ink-muted">0{index + 1}</p>
                <h3 className="mt-1.5 text-h4 tracking-[-0.01em]">{item.title}</h3>
                <p className="mt-1.5 text-small text-ink-muted">{item.detail}</p>
              </li>
            ))}
          </ol>
        )}

        {approved.length > 0 && (
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {approved.map((study) => (
              <li
                key={study.slug}
                className="rounded-xl border border-line bg-surface p-6 shadow-raise"
              >
                <p className="eyebrow">{study.client}</p>
                <h3 className="mt-2 text-h4">{study.title}</h3>
                <p className="mt-2 text-small text-ink-muted">{study.problem}</p>
                <Link
                  href={`/case-studies/#${study.slug}`}
                  className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-steel-900"
                >
                  <span className="link-grow">Read the case study</span>
                  <Icon name="arrow-right" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {reviewPlaceholders.length > 0 && (
          <div className="mt-10 rounded-xl border-2 border-dashed border-red-200 bg-surface p-6">
            <p className="flex flex-wrap items-center gap-2 text-small font-semibold text-red-700">
              <Icon name="flag" size={16} />
              Review build only: not for publication
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {reviewPlaceholders.map((item) => (
                <li key={item.id} className="rounded-lg border border-line bg-paper p-4">
                  <p className="font-display text-h4 font-semibold text-steel-900">{item.name}</p>
                  <p className="mt-1 text-small text-ink-muted">{item.status}</p>
                  <Badge className="mt-3">Placeholder</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </section>
  );
}
