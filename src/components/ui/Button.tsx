import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from './Icon';

export type ButtonVariant =
  'primary' | 'secondary' | 'quiet' | 'on-dark' | 'on-dark-outline' | 'accent';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-sm font-semibold ' +
  'transition-[background-color,border-color,color,box-shadow,scale] duration-(--duration-base) ease-(--ease-out-quart) ' +
  'active:scale-[0.97] active:duration-(--duration-instant) disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-steel-900 text-on-action shadow-raise hover:bg-steel-800 hover:shadow-float focus-visible:shadow-float',
  secondary:
    'border border-line-strong bg-surface text-steel-900 hover:border-steel-900 hover:bg-steel-50',
  quiet:
    'text-steel-900 underline decoration-transparent underline-offset-4 transition-[text-decoration-color] hover:decoration-current',
  'on-dark': 'bg-on-action text-steel-950 hover:underline',
  'on-dark-outline':
    'border border-on-dark-muted text-on-dark hover:border-on-dark hover:bg-on-action/8',
  accent: 'bg-red-600 text-on-action shadow-raise hover:bg-red-700 hover:shadow-float',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 text-small',
  md: 'min-h-11 px-5 text-small',
  lg: 'min-h-12 px-5 text-body',
};

/**
 * `wrap` lets a long label break onto a second line where the space is
 * narrower than the label (a 320px screen inside a padded panel), instead of
 * pushing the page sideways. Elsewhere labels stay on one line.
 */
export function buttonClass(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
  wrap = false,
) {
  return cn(
    base,
    wrap ? 'py-2.5 text-center leading-snug text-balance' : 'whitespace-nowrap',
    variants[variant],
    variant === 'quiet' ? 'px-0 min-h-11' : sizes[size],
    className,
  );
}

function Trailing({ icon }: { icon?: IconName }) {
  if (!icon) return null;
  return (
    <Icon
      name={icon}
      size={18}
      className="transition-transform duration-(--duration-medium) ease-(--ease-out-expo) group-hover/button:translate-x-[3px] group-focus-visible/button:translate-x-[3px]"
    />
  );
}

interface ButtonLinkProps extends Omit<ComponentProps<typeof Link>, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  className?: string;
  wrap?: boolean;
  children: ReactNode;
}

export function ButtonLink({
  variant,
  size,
  icon,
  className,
  wrap,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, size, className, wrap)} {...rest}>
      {children}
      <Trailing icon={icon} />
    </Link>
  );
}

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
}

export function Button({
  variant,
  size,
  icon,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, size, className)} {...rest}>
      {children}
      <Trailing icon={icon} />
    </button>
  );
}
