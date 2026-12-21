import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SolutionDetail } from '@/components/solutions/SolutionDetail';
import { getRelatedSolutions, getSolution, publicSolutions } from '@/content/registry';
import { pageMetadata } from '@/lib/metadata';

interface SolutionPageProps {
  params: Promise<{ slug: string }>;
}

/** One static page per public solution; any other slug is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return publicSolutions.map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({ params }: SolutionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return {};
  return pageMetadata({
    title: solution.kind === 'example' ? `${solution.name} (example)` : solution.name,
    description: solution.summary,
    path: `/ai-solutions/${solution.slug}/`,
  });
}

export default async function SolutionPage({ params }: SolutionPageProps) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();
  return <SolutionDetail solution={solution} related={getRelatedSolutions(solution)} />;
}
