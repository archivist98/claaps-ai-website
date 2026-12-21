import type { Metadata } from 'next';
import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';

export const metadata: Metadata = {
  title: 'Page not available',
  description: 'This page isn’t available. Browse current AI solutions or return to the home page.',
};

const routes = [
  { href: '/ai-solutions/', label: 'AI solutions', detail: 'Search the current catalogue' },
  { href: '/capabilities/', label: 'Capabilities', detail: 'Seven AI capability families' },
  { href: '/approach/', label: 'How we deliver', detail: 'Five stages, one example' },
  {
    href: '/contact/?intent=question',
    label: 'Talk to Our Team',
    detail: 'Ask about a solution or task',
  },
];

export default function NotFound() {
  return (
    <Container className="grid gap-12 py-16 lg:grid-cols-12 lg:py-24">
      <div className="lg:col-span-6">
        <h1 className="text-h1">This page isn’t available</h1>
        <p className="mt-5 max-w-[34rem] text-lead text-ink-muted">
          The address may be mistyped, or the page may have moved. If you followed a link to a
          solution, it may have been renamed or retired.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/ai-solutions/" size="lg" icon="arrow-right">
            Browse AI solutions
          </ButtonLink>
          <ButtonLink href="/" size="lg" variant="secondary">
            Go to the home page
          </ButtonLink>
        </div>
      </div>
      <nav aria-label="Popular pages" className="lg:col-span-5 lg:col-start-8">
        <ul className="divide-y divide-line border-y border-line">
          {routes.map((route) => (
            <li key={route.href}>
              <Link
                href={route.href}
                className="group flex min-h-16 items-center justify-between gap-4 py-3"
              >
                <span>
                  <span className="block font-semibold text-steel-900">{route.label}</span>
                  <span className="block text-small text-ink-muted">{route.detail}</span>
                </span>
                <Icon
                  name="arrow-right"
                  size={18}
                  className="text-steel-900 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  );
}
