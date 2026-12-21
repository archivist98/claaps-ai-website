import Link from 'next/link';
import { LogoLink } from '@/components/brand/Logo';
import { Container } from '@/components/ui/Container';
import { capabilities } from '@/content/capabilities';
import { publicSolutions } from '@/content/registry';
import { contactHref, demoHref, pendingDestinations, site } from '@/content/site';

export function Footer() {
  const columns = [
    {
      title: 'AI solutions',
      links: [
        { label: 'All AI solutions', href: '/ai-solutions/' },
        ...publicSolutions.slice(0, 6).map((solution) => ({
          label: solution.name,
          href: `/ai-solutions/${solution.slug}/`,
        })),
      ],
    },
    {
      title: 'Capabilities',
      links: capabilities.map((capability) => ({
        label: capability.short,
        href: `/capabilities/${capability.id}/`,
      })),
    },
    {
      title: 'Company',
      links: [
        { label: 'Industries', href: '/industries/' },
        { label: 'Our work', href: '/case-studies/' },
        { label: 'How we deliver', href: '/approach/' },
        { label: 'About CLAAPS', href: '/about/' },
        { label: 'Request a Demo', href: demoHref },
        { label: 'Talk to Our Team', href: contactHref },
      ],
    },
  ];

  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid gap-8 py-10 lg:grid-cols-[1.2fr_2fr] lg:gap-16 lg:py-12">
        <div className="max-w-sm">
          <LogoLink height={40} className="-ml-1.5" />
          <p className="mt-5 text-small text-ink-muted">
            {site.company} builds AI for customer service, document review, workflow automation and
            forecasting.
          </p>
          <p className="mt-4 text-caption text-ink-muted">
            Solutions and screens on this site are illustrative examples of our approach, not client
            deployments or measured results.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="font-display text-small font-semibold [font-stretch:106%] text-steel-900">
                {column.title}
              </h2>
              <ul className="mt-3 grid gap-0.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group inline-flex min-h-9 items-center text-small text-ink-muted transition-colors duration-(--duration-base) hover:text-steel-900"
                    >
                      <span className="link-grow">{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-3 py-6 text-caption text-ink-muted lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {site.year} {site.company}. Review build: not for publication.
          </p>
          <p>
            <span className="font-semibold text-ink">Awaiting approval, not yet linked: </span>
            {pendingDestinations.join(' · ')}
          </p>
        </Container>
      </div>
    </footer>
  );
}
