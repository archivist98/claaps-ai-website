import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface SectionHeaderProps {
  id: string;
  title: ReactNode;
  /** A short label above the heading that names the section's job. */
  eyebrow?: string;
  lead?: ReactNode;
  /** The next useful action, placed beside the heading on wide screens. */
  action?: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
}

export function SectionHeader({
  id,
  title,
  eyebrow,
  lead,
  action,
  tone = 'light',
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12',
        className,
      )}
    >
      <div className="max-w-[46rem]">
        {eyebrow && (
          <p className={cn('eyebrow mb-3', tone === 'dark' && 'text-on-dark-muted')}>{eyebrow}</p>
        )}
        <h2 id={id} className={cn('text-h2', tone === 'dark' && 'text-on-dark')}>
          {title}
        </h2>
        {lead && (
          <p
            className={cn(
              'mt-4 max-w-[40rem] text-lead',
              tone === 'dark' ? 'text-on-dark-muted' : 'text-ink-muted',
            )}
          >
            {lead}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
