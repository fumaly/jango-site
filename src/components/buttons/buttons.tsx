import type { Props } from 'jango-web';

/**
 * Ports of the marketing buttons. All three share the same trick: a blurred
 * glow circle follows the cursor inside the button. Jango does not expose
 * refs, so the handlers locate the glow span through the event target.
 */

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

function glowHandlers() {
  return {
    onMouseMove: (e: MouseEvent) => {
      const el = e.currentTarget as HTMLElement;
      const glow = el.querySelector<HTMLElement>('.btn-glow');
      if (!glow) return;
      const rect = el.getBoundingClientRect();
      glow.style.left = `${e.clientX - rect.left}px`;
      glow.style.top = `${e.clientY - rect.top}px`;
      glow.style.opacity = '1';
    },
    onMouseLeave: (e: MouseEvent) => {
      const el = e.currentTarget as HTMLElement;
      const glow = el.querySelector<HTMLElement>('.btn-glow');
      if (!glow) return;
      glow.style.opacity = '0';
    },
  };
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
  radius = '20px',
  'aria-label': ariaLabel,
}: ButtonProps) {
  const classes = `btn bg-white rounded text-black font-bold hover:cursor-pointer
          ${
            size === 'medium'
              ? 'pt-5 pb-5 pl-5 pr-5 sm:text-base text-[0.95rem] '
              : 'pt-4 pb-4 pl-4 pr-4 sm:text-[15px] text-[0.90rem]'
          } appearance-none isolate inset-0 overflow-hidden relative
          hover:scale-[0.98] transition-transform duration-100 active:scale-[0.95]
         ${className} ${
           disabled ? 'opacity-50 cursor-not-allowed pointer-events-none scale-[0.95]' : ''
         }`;

  const content = (
    <>
      <span>{children}</span>
      <span
        class="btn-glow absolute rounded-full pointer-events-none w-20 h-20
            bg-[var(--primary-color)] z-10
            transform -translate-x-1/2 -translate-y-1/2
            filter blur-lg mix-blend-lighten
            top-[-9999px] left-[-9999px] opacity-0 transition-opacity duration-300"
      />
    </>
  );

  const style = { borderRadius: radius };

  return (
    <div
      class={`relative overflow-hidden ${inline ? 'inline-flex' : 'flex'}`}
      style={style}
    >
      {href ? (
        <a
          href={href}
          class={classes}
          style={style}
          target={target}
          aria-label={ariaLabel}
          {...glowHandlers()}
        >
          {content}
        </a>
      ) : (
        <button type={type} class={classes} style={style} aria-label={ariaLabel} {...glowHandlers()}>
          {content}
        </button>
      )}
    </div>
  );
}

export function SecondaryButton({
  children,
  href = '#',
  className = '',
}: {
  children: Props['children'];
  href?: string;
  className?: string;
}) {
  return (
    <div class="relative inline-flex overflow-hidden">
      <a
        href={href}
        class={`btn bg-[#1e1c1c] rounded text-white font-bold
          pt-5 pb-5 pl-5 pr-5 rounded-[20px] inset-0 overflow-hidden relative
          hover:scale-[0.98] transition-transform duration-100
          active:scale-[0.95] sm:text-base text-[0.95rem]
         ${className}`}
        {...glowHandlers()}
      >
        <span>{children}</span>
        <span
          class="btn-glow absolute rounded-full pointer-events-none w-20 h-20
            bg-[grey] z-10
            transform -translate-x-1/2 -translate-y-1/2
            filter blur-lg mix-blend-darken
            top-[-9999px] left-[-9999px] opacity-0 transition-opacity duration-300"
        />
      </a>
    </div>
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
  const classes = `btn bg-white/10 border border-white/20 rounded text-white font-bold hover:cursor-pointer
          ${
            size === 'medium'
              ? 'pt-5 pb-5 pl-5 pr-5 sm:text-base text-[0.95rem] '
              : 'pt-4 pb-4 pl-4 pr-4 sm:text-[15px] text-[0.90rem]'
          } rounded-[20px] inset-0 overflow-hidden relative
          hover:scale-[0.98] transition-transform duration-100
          active:scale-[0.95] sm:text-base text-[0.95rem]
         ${className}`;

  const content = (
    <>
      <span class="flex items-center">{children}</span>
      <span
        class="btn-glow absolute rounded-full pointer-events-none w-5 h-5
            bg-[var(--primary-color)] z-10
            transform -translate-x-1/2 -translate-y-1/2
            filter blur-lg mix-blend-lighten
            opacity-0 transition-opacity duration-300"
      />
    </>
  );

  return (
    <div class={`relative ${inline ? 'inline-flex' : 'flex'} overflow-hidden`}>
      {href ? (
        <a href={href} class={classes} target={target} aria-label={ariaLabel} {...glowHandlers()}>
          {content}
        </a>
      ) : (
        <button type={type} class={classes} aria-label={ariaLabel} {...glowHandlers()}>
          {content}
        </button>
      )}
    </div>
  );
}
