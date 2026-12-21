import type { Metadata } from 'next';
import Link from 'next/link';
import { FinalCta } from '@/components/home/FinalCta';
import { PageIntro } from '@/components/layout/PageIntro';
import { Container } from '@/components/ui/Container';
import { Icon, type IconName } from '@/components/ui/Icon';
import { approvedIndustries } from '@/content/case-studies';
import { getSolution, getSolutionsForTeam } from '@/content/registry';
import { teams } from '@/content/teams';
import { pageMetadata } from '@/lib/metadata';
import type { TeamId } from '@/types/solution';

export const metadata: Metadata = pageMetadata({
  title: 'Industries and teams',
  description:
    'Find CLAAPS AI solutions by the team that does the work: customer service, finance and operations, HR and recruitment, or planning.',
  path: '/industries/',
});

const teamIcons: Record<TeamId, IconName> = {
  'customer-service': 'phone',
  'finance-operations': 'document',
  people: 'people',
  planning: 'chart',
};

export default function IndustriesPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Industries' }]}
        title="Industries and teams"
        lead="Find examples for customer service, operations, recruitment and planning."
      />

      <Container className="grid gap-10 py-8 lg:py-14">
        <section aria-labelledby="teams-title">
          <h2 id="teams-title" className="text-h2">
            Find solutions by team
          </h2>
          <p className="mt-3 max-w-[44rem] text-body text-ink-muted">
            Choose an illustrative solution to see what the task involves.
          </p>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {teams.map((team) => {
              const solutions = getSolutionsForTeam(team.id);
              return (
                <li
                  key={team.id}
                  data-rise
                  className="flex flex-col rounded-xl border border-line bg-surface p-6"
                >
                  <div className="flex items-start gap-4">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-steel-50 text-steel-900">
                      <Icon name={teamIcons[team.id]} size={20} />
                    </span>
                    <div>
                      <h3 className="text-h4 tracking-[-0.015em]">{team.name}</h3>
                      <p className="mt-1.5 text-small text-ink-muted">{team.need}</p>
                    </div>
                  </div>
                  <div className="mt-5 border-t border-line pt-4">
                    {solutions.length > 0 ? (
                      <ul className="grid gap-1">
                        {solutions.map((solution) => (
                          <li key={solution.slug}>
                            <Link
                              href={`/ai-solutions/${solution.slug}/`}
                              className="group inline-flex min-h-10 items-center gap-1.5 text-small font-semibold text-steel-900"
                            >
                              <span className="link-grow">{solution.name}</span>
                              <Icon
                                name="arrow-right"
                                size={14}
                                className="transition-transform duration-(--duration-base) group-hover:translate-x-[3px]"
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-small text-ink-muted">
                        No published example yet.{' '}
                        <Link
                          href="/contact/?intent=question"
                          className="font-semibold text-steel-900 underline underline-offset-4"
                        >
                          Ask us about it
                        </Link>
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="industries-title">
          <h2 id="industries-title" className="text-h2">
            Industries
          </h2>
          {approvedIndustries.length > 0 ? (
            <ul className="mt-8 grid gap-5 md:grid-cols-2">
              {approvedIndustries.map((industry) => (
                <li
                  key={industry.slug}
                  id={industry.slug}
                  className="rounded-xl border border-line bg-surface p-6 shadow-raise"
                >
                  <h3 className="text-h3">{industry.name}</h3>
                  <p className="mt-2 text-body text-ink-muted">{industry.summary}</p>
                  {industry.solutionSlugs.length > 0 && (
                    <ul className="mt-4 grid gap-1">
                      {industry.solutionSlugs.map((slug) => {
                        const solution = getSolution(slug);
                        return solution ? (
                          <li key={slug}>
                            <Link
                              href={`/ai-solutions/${slug}/`}
                              className="inline-flex min-h-9 items-center gap-1.5 text-small font-semibold text-steel-900 underline decoration-line-strong underline-offset-4 hover:decoration-steel-900"
                            >
                              {solution.name}
                            </Link>
                          </li>
                        ) : null;
                      })}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 flex gap-4 rounded-xl border border-line bg-paper p-6 sm:p-8">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-surface text-steel-900 shadow-raise">
                <Icon name="info" size={18} />
              </span>
              <div className="max-w-[44rem]">
                <p className="font-display text-h4 font-semibold text-steel-900">
                  No industry pages are published yet
                </p>
                <p className="mt-2 text-body text-ink-muted">
                  We share industry work only with client approval. Tell us about any requirements
                  specific to your sector.
                </p>
                <Link
                  href="/contact/?intent=question"
                  className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-steel-900 underline underline-offset-4"
                >
                  Tell us about your industry
                </Link>
              </div>
            </div>
          )}
        </section>
      </Container>

      <FinalCta />
    </>
  );
}
