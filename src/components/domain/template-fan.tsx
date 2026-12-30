import { state } from 'jango-web';
import { BlurIn } from '../animations/reveal';
import { SmartLink } from '../smart-link';
import { useMountEffect } from '../../lib/mount';
import { childrenToText } from '../../lib/children';

/**
 * Port of the marketing `CoursesFan`/`CourseCard`, presenting Jango's
 * official templates as a fanned deck of cards that straightens out as you
 * scroll past it.
 */

interface FanCard {
  title: string;
  description: string;
  tag: string;
  color: string;
  href: string;
}

const TEMPLATES: FanCard[] = [
  {
    title: 'minimal',
    description: 'A bare app shell, one page, one stylesheet.',
    tag: 'npm create jango-app',
    color: '100,100,100',
    href: '/templates#minimal',
  },
  {
    title: 'dashboard',
    description: 'Nested layouts, loaders and a loading boundary.',
    tag: 'jango dev',
    color: '166,13,116',
    href: '/templates#dashboard',
  },
  {
    title: 'blog',
    description: 'Dynamic routes, markdown-ish content, not-found page.',
    tag: 'src/pages/blog/[slug].tsx',
    color: '0,108,128',
    href: '/templates#blog',
  },
  {
    title: 'forms',
    description: 'Server actions, validation and progressive forms.',
    tag: '"use server"',
    color: '192,13,39',
    href: '/templates#forms',
  },
];

const BASE_ROTATION = 10;
const BASE_TRANSLATE_X = 150;
const BASE_TRANSLATE_Y = 30;

export function TemplateFan() {
  const revealed = state(false);
  const hovered = state<number | null>(null);

  useMountEffect(() => {
    const t = setTimeout(() => {
      revealed.value = true;
    }, 150);
    return () => clearTimeout(t);
  });

  const midIndex = (TEMPLATES.length - 1) / 2;

  const transformFor = (index: number) => {
    if (!revealed.value) {
      return 'translateY(200px) rotate(0deg)';
    }
    const offset = index - midIndex;
    const rotate = offset === 0 ? 0 : offset < 0 ? BASE_ROTATION : -BASE_ROTATION;
    const x = offset * BASE_TRANSLATE_X;
    const y = Math.abs(offset) * BASE_TRANSLATE_Y;
    if (hovered.value === index) {
      return `translate(0px, 0px) rotate(0deg) scale(1.04)`;
    }
    return `translate(${x}px, ${y}px) rotate(${rotate}deg)`;
  };

  return (
    <div
      class="relative flex justify-center items-end h-[420px] w-full overflow-visible my-10"
      style={{ perspective: '1400px' }}
    >
      {TEMPLATES.map((tpl, index) => {
        const offset = index - midIndex;
        return (
          <div
            key={tpl.title}
            class="absolute w-[280px] rounded-[24px] border border-white/10 cursor-pointer overflow-hidden"
            style={{
              transform: transformFor(index),
              transition:
                'transform 0.9s cubic-bezier(0.22,1,0.36,1), opacity 0.9s ease',
              opacity: revealed.value ? '1' : '0',
              zIndex: hovered.value === index ? 30 : 20 - Math.abs(offset),
              transitionDelay: `${index * 0.12}s`,
              background: `linear-gradient(135deg, rgba(${tpl.color}, 0.55), rgba(10,10,10,0.95))`,
            }}
            onMouseEnter={() => (hovered.value = index)}
            onMouseLeave={() => (hovered.value = null)}
          >
            <SmartLink href={tpl.href} class="block p-8 text-left">
              <div class="font-mono text-xs opacity-60 mb-6 truncate">
                {tpl.tag}
              </div>
              <h3 class="text-2xl font-semibold mb-3">{tpl.title}</h3>
              <p class="text-sm opacity-70 font-mono font-light leading-6">
                {tpl.description}
              </p>
              <div class="mt-8 flex items-center gap-2 text-sm font-semibold">
                Use template
                <svg
                  class="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </div>
            </SmartLink>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Port of `LettersReveal`: a sticky section where characters of the heading
 * light up one by one as you scroll through it, then a sub-caption fades in.
 */
export function LettersReveal({
  children,
  subComponent,
}: {
  children: unknown;
  subComponent?: unknown;
}) {
  const heading = childrenToText(children);
  const id = 'letters-reveal';

  useMountEffect(() => {
    const host = document.getElementById(id);
    if (!host) return;
    const sub = host.querySelector<HTMLElement>('.letters-sub');
    const charEls = host.querySelectorAll<HTMLElement>('.char');
    let raf = 0;

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = host.getBoundingClientRect();
        const total = host.offsetHeight - window.innerHeight;
        const progress = Math.min(Math.max(-rect.top / Math.max(total, 1), 0), 1);
        const chars = charEls.length;
        charEls.forEach((c, index) => {
          const threshold = index / chars;
          const opacity = progress > threshold ? '1' : '0.2';
          if (c.style.opacity !== opacity) c.style.opacity = opacity;
        });
        if (sub) {
          const done = progress > 0.85;
          sub.style.opacity = done ? '1' : '0';
          sub.style.filter = done ? 'blur(0px)' : 'blur(10px)';
        }
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  });

  const chars = Array.from(heading);

  return (
    <div id={id} class="will-change-transform h-[300vh] relative">
      <div class="w-full h-[100vh] sticky top-[0] overflow-hidden">
        <div class="w-full h-full relative overflow-hidden">
          <div class="relative flex flex-col items-center justify-center h-full w-full">
            <BlurIn>
              <h4 class="text-center font-medium leading-[1.1] text-[9vw] lg:text-[7vw] max-w-full px-6">
                {chars.map((c, i) => (
                  <span key={i} class="char inline-block opacity-20">
                    {c === ' ' ? ' ' : c}
                  </span>
                ))}
              </h4>
            </BlurIn>
          </div>
          {subComponent ? (
            <div
              class="letters-sub absolute top-1/2 left-0 right-0 opacity-0 blur-xl xl:translate-y-[75%] md:translate-y-[50%] translate-y-[25%] will-change-opacity will-change-filter transition-all duration-500"
            >
              {subComponent as never}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
