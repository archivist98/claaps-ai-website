/* eslint-disable @next/next/no-img-element -- the supplied PNG is served unchanged at its own proportions */
import Link from 'next/link';
import { cn } from '@/lib/cn';

/** Intrinsic size of the supplied logo file (913 × 273). */
const RATIO = 913 / 273;

interface LogoProps {
  /** Rendered height in pixels; width follows the original proportions. */
  height?: number;
  className?: string;
  priority?: boolean;
}

/** The supplied CLAAPS logo, unchanged, linking home. */
export function LogoLink({ height = 40, className, priority = false }: LogoProps) {
  return (
    <Link href="/" className={cn('brand-link inline-flex shrink-0 rounded-sm', className)}>
      <img
        src="/brand/claaps-logo.png"
        alt="CLAAPS home"
        width={Math.round(height * RATIO)}
        height={height}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        style={{ height, width: 'auto' }}
      />
    </Link>
  );
}
