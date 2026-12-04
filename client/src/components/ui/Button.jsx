import React from 'react';
import { cn } from '../../utils/cn';

const variants = {
  primary:
    'bg-primary text-primary-fg hover:opacity-90 border border-transparent shadow-surface',
  secondary:
    'bg-surface text-fg border border-line hover:bg-subtle hover:border-line-strong shadow-surface',
  ghost:
    'bg-transparent text-fg-secondary hover:text-fg hover:bg-subtle border border-transparent',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 border border-transparent shadow-surface',
  dangerSubtle:
    'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 hover:bg-rose-500/15',
  signal:
    'bg-signal text-signal-fg hover:opacity-90 border border-transparent shadow-surface',
};

const sizes = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-3.5 text-xs sm:text-sm gap-2',
  lg: 'h-10 px-5 text-sm gap-2',
  icon: 'h-8 w-8 p-0',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        className
      )}
      {...props}
    />
  );
}
