import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon } from './Icon';

type Tone = 'neutral' | 'navy' | 'quiet';

const tones: Record<Tone, string> = {
  neutral: 'border border-line bg-surface text-ink-muted',
  navy: 'bg-steel-900 text-on-action',
  quiet: 'bg-steel-50 text-steel-900',
};

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex min-h-6 items-center gap-1.5 rounded-full px-2.5 text-caption font-semibold whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Marks scripted or concept content so nobody mistakes it for a live system,
 * a real client or a measured result.
 */
export function IllustrativeTag({
  className,
  children = 'Illustrative example',
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex min-h-7 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 text-caption font-semibold whitespace-nowrap text-ink-muted',
        className,
      )}
    >
      <Icon name="info" size={14} className="text-steel-900" />
      {children}
    </span>
  );
}

/** States how a solution record may be read: as an example, a product or a delivered implementation. */
export function KindBadge({
  kind,
  className,
}: {
  kind: 'example' | 'product' | 'implementation';
  className?: string;
}) {
  if (kind === 'example') {
    return (
      <Badge tone="neutral" className={className}>
        Example
      </Badge>
    );
  }
  return (
    <Badge tone="navy" className={className}>
      {kind === 'product' ? 'Product' : 'Implementation'}
    </Badge>
  );
}
