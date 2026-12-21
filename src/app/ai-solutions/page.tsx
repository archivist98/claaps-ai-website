import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FinalCta } from '@/components/home/FinalCta';
import { PageIntro } from '@/components/layout/PageIntro';
import { Catalogue, CatalogueFallback } from '@/components/solutions/Catalogue';
import { Container } from '@/components/ui/Container';
import { capabilityLabel } from '@/content/capabilities';
import { getSolutionSummaries, publicSolutions } from '@/content/registry';
import { usedCategories } from '@/lib/catalogue';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'AI solutions',
  description:
    'Search CLAAPS AI solutions by the problem they solve, or filter by capability: knowledge search, voice AI, automation, generative AI and more.',
  path: '/ai-solutions/',
});

export default function SolutionsPage() {
  // Only public records reach this client component.
  const solutions = getSolutionSummaries();
  const categories = usedCategories(publicSolutions).map((id) => ({
    id,
    label: capabilityLabel(id),
  }));

  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Home', href: '/' }, { label: 'AI solutions' }]}
        title="AI solutions"
        lead="Choose a task to try a fictional example, or open the full solution."
      />
      <Container className="pt-6 pb-8">
        <Suspense fallback={<CatalogueFallback solutions={solutions} categories={categories} />}>
          <Catalogue solutions={solutions} categories={categories} />
        </Suspense>
        <p className="mt-8 text-small text-ink-muted">
          Stock photos illustrate the work. Examples use fictional data and show no client
          deployments.
        </p>
      </Container>
      <FinalCta
        title="Don’t see your problem here?"
        body="Most of our work starts with a task that isn’t on a list. Tell us what your team does today and we’ll show what AI could take on."
      />
    </>
  );
}
