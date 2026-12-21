import type { Metadata } from 'next';
import { CaseStudyStory } from '@/components/case-studies/CaseStudyStory';
import { FinalCta } from '@/components/home/FinalCta';
import { PageIntro } from '@/components/layout/PageIntro';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { approvedCaseStudies, exampleCaseStudy, reviewPlaceholders } from '@/content/case-studies';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Our work',
  description:
    'How CLAAPS reports a project: the problem, our approach and the result. Case studies are published only with the client’s written approval.',
  path: '/case-studies/',
});

export default function CaseStudiesPage() {
  const hasApproved = approvedCaseStudies.length > 0;

  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Our work' }]}
        title={hasApproved ? 'Case studies' : 'Our work'}
        lead="See how we document the problem, the engineering decisions and the evidence behind a result."
      />

      <Container className="grid gap-10 py-10 lg:py-14">
        {hasApproved ? (
          <section aria-labelledby="approved-title">
            <h2 id="approved-title" className="sr-only">
              Approved case studies
            </h2>
            <div className="grid gap-8">
              {approvedCaseStudies.map((study) => (
                <CaseStudyStory key={study.slug} study={study} headingLevel="h3" />
              ))}
            </div>
          </section>
        ) : (
          <section aria-labelledby="none-title" className="grid gap-8">
            <div className="flex gap-4 rounded-xl border border-line bg-paper p-6 sm:p-8">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-steel-900 shadow-raise">
                <Icon name="document" size={18} />
              </span>
              <div className="max-w-[44rem]">
                <h2 id="none-title" className="text-h3">
                  No client case studies are published yet
                </h2>
                <p className="mt-2 text-body text-ink-muted">
                  We publish client work only with written approval. The example below uses a
                  fictional project.
                </p>
              </div>
            </div>
            <CaseStudyStory study={exampleCaseStudy} headingLevel="h3" />
          </section>
        )}

        {reviewPlaceholders.length > 0 && (
          <section
            aria-labelledby="review-title"
            className="rounded-xl border-2 border-dashed border-red-200 bg-surface p-6 sm:p-8"
          >
            <h2
              id="review-title"
              className="flex flex-wrap items-center gap-2 text-h4 text-red-700"
            >
              <Icon name="flag" size={18} />
              Review build only: not for publication
            </h2>
            <p className="mt-2 max-w-[44rem] text-small text-ink-muted">
              Proposed case studies awaiting client approval. Only a working name is held; no client
              details, results or images are stored or shown.
            </p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {reviewPlaceholders.map((item) => (
                <li key={item.id} className="rounded-lg border border-line bg-paper p-4">
                  <p className="font-display text-h4 font-semibold text-steel-900">{item.name}</p>
                  <p className="mt-1 text-small text-ink-muted">{item.status}</p>
                  <Badge className="mt-3">Placeholder</Badge>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-col gap-4 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[40rem] text-body text-ink-muted">
            Want to see how a solution would work on your own material?
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/ai-solutions/" variant="secondary">
              Explore AI Solutions
            </ButtonLink>
            <ButtonLink href="/contact/?intent=demo" icon="arrow-right">
              Request a Demo
            </ButtonLink>
          </div>
        </div>
      </Container>

      <FinalCta />
    </>
  );
}
