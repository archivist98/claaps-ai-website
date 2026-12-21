import { SolutionCard, SolutionGroup } from '@/components/solutions/SolutionCard';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { toSummary } from '@/lib/catalogue';
import { getFeaturedSolutions, publicSolutions } from '@/content/registry';

export function FeaturedSolutions() {
  const featured = getFeaturedSolutions().map(toSummary);

  return (
    <section aria-labelledby="featured-title" className="py-10 lg:py-14">
      <Container>
        <SectionHeader
          id="featured-title"
          eyebrow="Featured solutions"
          title="AI solutions in practice"
          lead="Follow a task from the first question to the next decision."
          action={
            <ButtonLink href="/ai-solutions/" variant="secondary" icon="arrow-right">
              Browse all {publicSolutions.length} solutions
            </ButtonLink>
          }
        />
        <SolutionGroup>
          <ul className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {featured.map((solution) => (
              <li key={solution.slug} data-rise>
                <SolutionCard
                  solution={solution}
                  sizes="(min-width: 1280px) 280px, (min-width: 640px) 46vw, 92vw"
                />
              </li>
            ))}
          </ul>
        </SolutionGroup>
        <p className="mt-6 text-small text-ink-muted">
          Illustrative stock photos and fictional examples.
        </p>
      </Container>
    </section>
  );
}
