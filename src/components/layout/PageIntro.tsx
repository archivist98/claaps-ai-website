import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Container } from '@/components/ui/Container';
import { cn } from '@/lib/cn';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-ink-muted">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            {index > 0 && (
              <span aria-hidden className="text-line-strong">
                /
              </span>
            )}
            {item.href ? (
              <Link href={item.href} className="link-grow transition-colors hover:text-steel-900">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

interface PageIntroProps {
  title: ReactNode;
  eyebrow?: string;
  lead?: ReactNode;
  crumbs?: Crumb[];
  /** Actions or notes under the lead. */
  children?: ReactNode;
  /** A visual beside the title on wide screens (below it on narrow ones). */
  aside?: ReactNode;
  className?: string;
}

const step = (n: number) => ({ '--enter-step': n }) as CSSProperties;

/** Title block for inner pages. */
export function PageIntro({
  title,
  eyebrow,
  lead,
  crumbs,
  children,
  aside,
  className,
}: PageIntroProps) {
  return (
    <div className="border-b border-line bg-paper">
      <Container
        className={cn(
          'py-7 lg:py-10',
          aside ? 'grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14' : undefined,
          className,
        )}
      >
        <div>
          {crumbs && <Breadcrumbs items={crumbs} className="enter mb-4" />}
          {eyebrow && (
            <p className="enter eyebrow mb-3" style={step(1)}>
              {eyebrow}
            </p>
          )}
          <h1 className="enter max-w-[48rem] text-h1" style={step(1)}>
            {title}
          </h1>
          {lead && (
            <p className="enter mt-3 max-w-[42rem] text-lead text-ink-muted" style={step(2)}>
              {lead}
            </p>
          )}
          {children && (
            <div className="enter" style={step(3)}>
              {children}
            </div>
          )}
        </div>
        {aside && (
          <div className="enter" style={step(2)}>
            {aside}
          </div>
        )}
      </Container>
    </div>
  );
}
