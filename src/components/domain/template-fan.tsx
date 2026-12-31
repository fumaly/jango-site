import { BlurIn } from '../animations/reveal';
import { SmartLink } from '../smart-link';
import { childrenToText } from '../../lib/children';
import { useMountEffect } from '../../lib/mount';

interface TemplateCard {
  title: string;
  description: string;
  tag: string;
  accent: string;
  href: string;
}

const TEMPLATES: TemplateCard[] = [
  {
    title: 'minimal',
    description: 'A bare app shell, one page, one stylesheet.',
    tag: 'npm create jango-app',
    accent: '#d6ff5c',
    href: '/templates#minimal',
  },
  {
    title: 'dashboard',
    description: 'Nested layouts, loaders and a loading boundary.',
    tag: 'jango dev',
    accent: '#5eead4',
    href: '/templates#dashboard',
  },
  {
    title: 'blog',
    description: 'Dynamic routes, markdown-ish content, not-found page.',
    tag: 'src/pages/blog/[slug].tsx',
    accent: '#8fd3ff',
    href: '/templates#blog',
  },
  {
    title: 'forms',
    description: 'Server actions, validation and progressive forms.',
    tag: '"use server"',
    accent: '#ffb86b',
    href: '/templates#forms',
  },
];

export function TemplateFan() {
  return (
    <div class="mt-14 w-full">
      <div class="flex items-center justify-between border-b border-white/10 pb-3">
        <span class="eyebrow">Template index</span>
        <span class="eyebrow text-white/30">04 starters / typed</span>
      </div>

      {TEMPLATES.map((tpl, index) => (
        <BlurIn key={tpl.title} delay={0.05 + index * 0.06} duration={0.7} distance={12}>
          <SmartLink
            href={tpl.href}
            class="group grid grid-cols-[30px_1fr_32px] items-center gap-x-4 gap-y-0 border-b border-white/10 px-2 py-6 transition-colors hover:bg-white/[0.035] sm:grid-cols-[48px_190px_220px_1fr_36px] sm:gap-6 sm:px-4 sm:py-8"
          >
            <span class="self-start pt-1 font-mono text-[10px] tracking-[0.16em] text-[var(--primary-color)] sm:self-center sm:pt-0">
              {String(index + 1).padStart(2, '0')}
            </span>

            <div class="min-w-0">
              <div class="flex items-baseline gap-3">
                <span
                  class="inline-block h-2 w-2 shrink-0"
                  style={{ backgroundColor: tpl.accent }}
                />
                <h3 class="font-display text-2xl font-medium leading-none tracking-[-0.04em] text-white sm:text-3xl">
                  {tpl.title}
                </h3>
              </div>
              <p class="mt-2 font-mono text-[11px] font-light leading-5 text-[var(--color-muted)] sm:hidden">
                {tpl.description}
              </p>
              <span class="mt-2 block truncate font-mono text-[9px] uppercase tracking-[0.14em] text-white/30 sm:hidden">
                {tpl.tag}
              </span>
            </div>

            <span class="hidden truncate font-mono text-[9px] uppercase tracking-[0.14em] text-white/30 sm:block">
              {tpl.tag}
            </span>

            <p class="hidden font-mono text-[11px] font-light leading-6 text-[var(--color-muted)] sm:block">
              {tpl.description}
            </p>

            <span class="grid h-8 w-8 place-items-center border border-white/12 text-xs text-white/45 transition-colors group-hover:border-[var(--primary-color)] group-hover:text-[var(--primary-color)] sm:h-9 sm:w-9">
              -&gt;
            </span>
          </SmartLink>
        </BlurIn>
      ))}
    </div>
  );
}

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

  const words = heading.split(/\s+/).filter(Boolean);
  const wordSpans: unknown[] = [];
  words.forEach((word, wi) => {
    wordSpans.push(
      <span key={`word-${wi}`} class="inline-block whitespace-nowrap">
        {Array.from(word).map((c, i) => (
          <span key={i} class="char inline-block opacity-20">
            {c}
          </span>
        ))}
      </span>,
    );
    if (wi < words.length - 1) wordSpans.push(' ');
  });

  return (
    <div id={id} class="will-change-transform h-[300vh] relative">
      <div class="w-full h-[100vh] sticky top-[0] overflow-hidden">
        <div class="w-full h-full relative overflow-hidden">
          <div class="relative flex flex-col items-center justify-center h-full w-full">
            <BlurIn>
              <h4 class="text-center font-medium leading-[1.1] text-[9vw] lg:text-[7vw] max-w-full px-6">
                {wordSpans as never}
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
