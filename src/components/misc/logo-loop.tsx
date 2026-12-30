import { onCleanup, onMount, state } from 'jango-web';
import { SmartLink } from '../smart-link';

export interface LoopLogo {
  label: string;
  href: string;
  path: string;
}

/**
 * Port of the marketing `LogoLoop`: an infinite marquee for the brand strip
 * on small screens. Duplicated track + CSS keyframe translation.
 */
export function LogoLoop({
  logos,
  speed = 50,
}: {
  logos: LoopLogo[];
  speed?: number;
}) {
  const paused = state(false);
  return (
    <div
      class="relative w-full overflow-hidden py-10"
      onMouseEnter={() => (paused.value = true)}
      onMouseLeave={() => (paused.value = false)}
    >
      <style>{`
        @keyframes logoMarquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
      <div
        class="flex w-max items-center"
        style={{
          animation: `logoMarquee ${speed}s linear infinite`,
          animationPlayState: paused.value ? 'paused' : 'running',
        }}
      >
        {[...logos, ...logos].map((logo, i) => (
          <a
            key={`${logo.label}-${i}`}
            href={logo.href}
            target="_blank"
            rel="noreferrer"
            class="mx-10 flex items-center"
            aria-label={logo.label}
          >
            <svg
              viewBox="0 0 24 24"
              class="w-10 h-10 fill-current text-white/80"
              role="img"
            >
              <path d={logo.path} />
            </svg>
          </a>
        ))}
      </div>
    </div>
  );
}

/**
 * Port of `AnimatedArrow`: a long arrow that stretches on hover.
 */
export function AnimatedArrow({
  width = 40,
  reverse = false,
  onClick,
}: {
  width?: number;
  reverse?: boolean;
  onClick?: () => void;
}) {
  return (
    <span
      class="inline-flex items-center justify-center group"
      style={{ width: `${width}px`, transform: reverse ? 'rotate(180deg)' : '' }}
      onClick={onClick}
    >
      <svg
        viewBox="0 0 100 10"
        preserveAspectRatio="none"
        class="w-full h-[10px] overflow-visible"
      >
        <line
          x1="0"
          y1="5"
          x2="84"
          y2="5"
          stroke="currentColor"
          stroke-width="1.5"
          vector-effect="non-scaling-stroke"
          class="origin-left transition-transform duration-300 group-hover:scale-x-110"
        />
        <path
          d="M80 1 L90 5 L80 9"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          vector-effect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}
