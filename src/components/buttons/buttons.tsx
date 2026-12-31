import type { Props } from 'jango-web';

interface ButtonProps {
  children: Props['children'];
  href?: string;
  className?: string;
  target?: string;
  type?: 'button' | 'submit';
  size?: 'small' | 'medium';
  disabled?: boolean;
  inline?: boolean;
  radius?: string;
  'aria-label'?: string;
}

const base =
  'group relative inline-flex items-center justify-center gap-2 border font-mono uppercase tracking-[0.16em] transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary-color)]';

function sizeClass(size: ButtonProps['size']) {
  return size === 'small'
    ? 'px-4 py-3 text-[10px]'
    : 'px-6 py-4 text-[11px]';
}

function Trigger({
  href,
  target,
  type,
  className,
  ariaLabel,
  children,
}: {
  href?: string;
  target?: string;
  type: 'button' | 'submit';
  className: string;
  ariaLabel?: string;
  children: Props['children'];
}) {
  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={target === '_blank' ? 'noreferrer' : undefined}
        class={className}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    );
  }
  return (
    <button type={type} class={className} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

export function PrimaryButton({
  children,
  href,
  className = '',
  target,
  type = 'button',
  size = 'medium',
  disabled = false,
  inline = true,
  'aria-label': ariaLabel,
}: ButtonProps) {
  const classes = `${base} ${sizeClass(size)} rounded-[2px] border-[var(--primary-color)] bg-[var(--primary-color)] font-semibold text-[var(--color-ink)] hover:-translate-y-0.5 hover:bg-[#e6ff9b] ${
    inline ? '' : 'w-full'
  } ${className} ${
    disabled ? 'pointer-events-none scale-[0.98] opacity-50' : ''
  }`;

  return (
    <Trigger href={href} target={target} type={type} className={classes} ariaLabel={ariaLabel}>
      {children}
      <span aria-hidden="true" class="text-sm leading-none transition-transform duration-200 group-hover:translate-x-0.5">
        -&gt;
      </span>
    </Trigger>
  );
}

export function SecondaryButton({
  children,
  href = '#',
  className = '',
  size = 'medium',
  'aria-label': ariaLabel,
}: {
  children: Props['children'];
  href?: string;
  className?: string;
  size?: 'small' | 'medium';
  'aria-label'?: string;
}) {
  const classes = `${base} ${sizeClass(size)} rounded-[2px] border-white/15 bg-white/[0.03] text-[var(--color-text)] hover:-translate-y-0.5 hover:border-[var(--primary-color)] hover:text-[var(--primary-color)] ${className}`;

  return (
    <Trigger href={href} type="button" className={classes} ariaLabel={ariaLabel}>
      {children}
      <span aria-hidden="true" class="text-sm leading-none transition-transform duration-200 group-hover:translate-x-0.5">
        -&gt;
      </span>
    </Trigger>
  );
}

export function TransparentButton({
  children,
  href,
  className = '',
  target,
  type = 'button',
  size = 'medium',
  inline = true,
  'aria-label': ariaLabel,
}: ButtonProps) {
  const classes = `${base} ${sizeClass(size)} rounded-[2px] border-white/20 bg-transparent text-[var(--color-text)] hover:-translate-y-0.5 hover:border-[var(--primary-color)] hover:text-[var(--primary-color)] ${
    inline ? '' : 'w-full'
  } ${className}`;

  return (
    <Trigger href={href} target={target} type={type} className={classes} ariaLabel={ariaLabel}>
      {children}
    </Trigger>
  );
}
