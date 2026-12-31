import type { Props } from 'jango-web';

/**
 * Port of `ShineText`: a light sweep traveling across the text.
 */
export function ShineText({
  className = '',
  children,
}: {
  className?: string;
  children: string;
}) {
  return (
    <span
      class={`bg-clip-text text-[#b5b5b5a4] animate-shine bg-gradient-to-r from-white via-white/50 to-white bg-[length:200%_100%] ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(120deg, #fff 30%, rgba(255, 255, 255, 0.5), #fff 70%)',
        backgroundSize: '200% 100%',
        WebkitBackgroundClip: 'text',
      }}
    >
      {children}
    </span>
  );
}

/**
 * Port of `SpotlightCard`: a radial highlight that follows the cursor.
 * Jango has no refs, so the handlers locate the overlay through the event
 * target.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(255, 255, 255, 0.25)',
}: {
  children: Props['children'];
  className?: string;
  spotlightColor?: string;
}) {
  const handlers = {
    onMouseMove: (e: MouseEvent) => {
      const el = e.currentTarget as HTMLElement;
      const overlay = el.querySelector<HTMLElement>('.spotlight-overlay');
      if (!overlay) return;
      const rect = el.getBoundingClientRect();
      overlay.style.background = `radial-gradient(circle at ${e.clientX - rect.left}px ${e.clientY - rect.top}px, ${spotlightColor}, transparent 60%)`;
    },
    onMouseEnter: (e: MouseEvent) => {
      const el = e.currentTarget as HTMLElement;
      const overlay = el.querySelector<HTMLElement>('.spotlight-overlay');
      if (overlay) overlay.style.opacity = '0.6';
    },
    onMouseLeave: (e: MouseEvent) => {
      const el = e.currentTarget as HTMLElement;
      const overlay = el.querySelector<HTMLElement>('.spotlight-overlay');
      if (overlay) overlay.style.opacity = '0';
    },
  };

  return (
    <div class={`relative overflow-hidden ${className}`} {...handlers}>
      <div
        class="spotlight-overlay pointer-events-none absolute inset-0 transition-opacity duration-300 ease-in-out"
        style={{ opacity: '0' }}
      />
      {children}
    </div>
  );
}

/**
 * Port of `FlashlightText`: large terminal commands that light up under the
 * cursor. Driven by the animation controller from a data attribute.
 */
export function FlashlightText({ text }: { text: string }) {
  const lines = text.split('<br />');

  return (
    <div
      data-anim="flashlight"
      class="relative overflow-hidden w-full text-center py-24"
    >
      <div
        class="flashlight-glow absolute w-[500px] h-[500px] pointer-events-none rounded-full"
        style={{
          left: '-9999px',
          top: '-9999px',
          opacity: '0',
          transform: 'translate(-50%, -50%)',
          transition: 'opacity 0.3s ease',
          background:
            'radial-gradient(circle, rgba(234, 40, 69, 0.22), transparent 65%)',
          filter: 'blur(30px)',
        }}
      />
      <div class="relative z-10 font-mono font-light sm:text-2xl text-lg leading-relaxed text-white/85 select-none">
        {lines.map((line, i) => (
          <div key={i}>{line.trim()}</div>
        ))}
      </div>
      <div
        class="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(234, 40, 69, 0.08), transparent 60%)',
        }}
      />
    </div>
  );
}
