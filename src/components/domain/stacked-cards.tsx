import { state } from 'jango-web';
import { BlurIn } from '../animations/reveal';
import NoiseOverlay from '../backgrounds/noise-overlay';
import { SmartLink } from '../smart-link';
import { useMountEffect } from '../../lib/mount';
import type { Props } from 'jango-web';

/**
 * Port of the marketing `ServiceCard`: full-height product card with a
 * gradient header, a screenshot frame, a rotating feature list (with progress
 * bars) and a "check it out" cursor bubble.
 */
export interface ServiceCardItem {
  title: string;
  description: string;
}

export function ServiceCard({
  index,
  title,
  description,
  screenshot,
  href,
  cardItems,
  colors = ['#111111', '#202020', '#111'],
  itemsBackground = 'radial-gradient(circle at 75% 50%, rgba(24, 52, 36, 1), #0a1710 30%)',
}: {
  index: string;
  title: string;
  description: string;
  screenshot: Props['children'];
  href: string;
  cardItems: ServiceCardItem[];
  colors?: [string, string, string];
  itemsBackground?: string;
}) {
  const activeItem = state(0);
  const INTERVAL = 8000;

  useMountEffect(() => {
    const interval = setInterval(() => {
      activeItem.value = (activeItem.value + 1) % cardItems.length;
    }, INTERVAL);
    return () => clearInterval(interval);
  });

  return (
    <div class="relative flex flex-col items-center lg:h-[calc(100vh-80px)] h-[calc(100vh-40px)] overflow-hidden border border-white/10">
      <div class="relative flex flex-grow-1 w-full">
        <div class="relative z-10 flex w-full flex-col overflow-hidden text-center min-h-[250px] px-12 pt-12 pb-0 sm:px-16 sm:pt-14 md:block">
          <div class="absolute inset-0 z-0 left-0 right-0 top-0 bottom-0">
            <div
              class="absolute left-0 top-0 bottom-0 right-0 z-0"
              style={{
                background: `linear-gradient(135deg, ${colors[0]} 0%, ${colors[1]} 50%, ${colors[2]} 100%)`,
              }}
            />
            <div class="md:bg-[radial-gradient(circle_at_50%_60%,rgba(214,255,92,0.32),transparent_32%)] bg-[radial-gradient(circle_at_50%_80%,rgba(214,255,92,0.28),transparent_32%)] absolute inset-0 z-0 left-0 right-0 top-0 bottom-0 opacity-90 blur-xl" />
            <NoiseOverlay />
          </div>
          <div class="relative z-10">
            <div class="mb-8 flex items-center justify-center gap-3 font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
              <span class="text-[var(--primary-color)]">{index}</span>
              <span class="h-px w-8 bg-white/20" />
              <span>Tooling / {title}</span>
            </div>
            <BlurIn duration={0.5}>
              <h3 class="mb-6 font-display text-4xl font-medium tracking-[-0.05em] sm:text-6xl">
                {title}
              </h3>
            </BlurIn>
            <BlurIn delay={0.1} duration={0.5}>
              <h5 class="font-mono text-sm font-light leading-6">{description}</h5>
            </BlurIn>
          </div>
          <BlurIn
            delay={0.2}
            duration={0.5}
            className="relative z-2 mt-auto h-auto w-full max-h-[40vh] sm:mt-0 sm:w-auto sm:max-h-[35vh]"
          >
            <div
              class="relative z-2 mx-auto mt-6 max-w-full border border-white/12 bg-[#07110c]/60 p-4 pb-0 sm:mt-10 sm:max-w-[90%]"
            >
              <div class="relative z-2">{screenshot}</div>
            </div>
          </BlurIn>
          <div class="pointer-events-none absolute inset-4 z-[101]">
            <span class="absolute left-0 top-0 h-4 w-4 border-l border-t border-white/35" />
            <span class="absolute right-0 top-0 h-4 w-4 border-r border-t border-white/35" />
            <span class="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-white/35" />
            <span class="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-white/35" />
          </div>
          <SmartLink
            href={href}
            class="absolute top-0 bottom-0 left-0 right-0 z-[102] flex items-end justify-center pb-8 group"
          >
            <span class="z-100 flex scale-0 items-center gap-3 border border-[var(--primary-color)] bg-[var(--primary-color)] px-6 py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink)] transition-transform duration-200 group-hover:scale-100">
              Open tool <span aria-hidden="true">-&gt;</span>
            </span>
          </SmartLink>
        </div>
      </div>
      <div
        class="flex flex-row sm:py-10 sm:px-12 py-6 px-8 2xl:py-14 2xl:px-20 w-full flex-grow-1"
        style={{ background: itemsBackground }}
      >
        <div class="grid md:grid-cols-3 grid-rows gap-16 flex-grow-1 flex xl:min-h-[100px] lg:min-h-[160px] md:min-h-[180px] min-h-[170px] relative">
          {cardItems.map((item, idx) => (
            <div
              key={idx}
              class={`cursor-pointer service-card-item absolute inset-0 transition-opacity duration-300 ${
                activeItem.value === idx
                  ? 'is-active opacity-100'
                  : 'opacity-0 pointer-events-none'
              }`}
              aria-hidden={activeItem.value === idx ? undefined : 'true'}
              onClick={() => (activeItem.value = idx)}
            >
              <h4
                class={`sm:text-xl flex justify-between items-center text-lg font-medium mb-4 transition-opacity duration-150`}
              >
                <span>{item.title}</span>
                <span class="ml-2 sm:hidden font-mono font-light text-sm opacity-50">
                  {`(${idx + 1}/${cardItems.length})`}
                </span>
              </h4>
              <p
                class={`sm:text-sm text-xs leading-6 font-light font-mono transition-opacity duration-150`}
              >
                {item.description}
              </p>
              <div class="progress-bar mt-4 w-full bg-[rgba(255,255,255,0.1)] rounded-[4px] h-[2px] absolute bottom-0 left-0 right-0 overflow-hidden">
                <div
                  class={`absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[var(--primary-color)]/30 to-[var(--primary-color)] rounded-[4px] h-[2px] ${
                    activeItem.value === idx
                      ? 'animate-progressBar'
                      : 'w-0'
                  }`}
                  style={
                    activeItem.value === idx
                      ? { animation: `progressBar ${INTERVAL}ms linear 1` }
                      : undefined
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .service-card-item h4, .service-card-item p { opacity: 0.25; transition: opacity 0.15s ease; }
        .service-card-item.is-active h4, .service-card-item.is-active p { opacity: 1; }
        .service-card-item:hover h4, .service-card-item:hover p { opacity: 1; }
        @keyframes progressBar { from { width: 0%; } to { width: 100%; } }
      `}</style>
    </div>
  );
}

/**
 * Port of the marketing `StackedCards`: full-height cards that pin in place
 * while the next card slides over them. The original leans on ScrollTrigger;
 * this port uses CSS sticky positioning plus a scroll listener that tilts and
 * fades the covered card, which produces the same stacking feel.
 */
export function StackedCards({ cards }: { cards: Props['children'][] }) {
  const id = `stack-${cards.length}`;

  useMountEffect(() => {
    const host = document.getElementById(id);
    if (!host) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const wrappers = host.querySelectorAll<HTMLElement>('.card-wrapper');
        wrappers.forEach((wrapper) => {
          const card = wrapper.querySelector<HTMLElement>('.card');
          if (!card) return;
          const rect = wrapper.getBoundingClientRect();
          const progress = Math.min(
            Math.max((window.innerHeight - rect.top) / (window.innerHeight + rect.height * 0.2), 0),
            1,
          );
          // The active card rests; cards further up the stack tilt away.
          const tilt = (1 - progress) * 30;
          card.style.transform = `perspective(1200px) rotateX(${tilt * 0.4}deg) scale(${1 - tilt * 0.002})`;
        });
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  });

  return (
    <div id={id} class="wrapper py-24 w-full min-h-screen max-w-[1920px] mx-auto">
      <div class="cards mx-auto w-full px-4 sm:px-5 md:px-8 lg:px-10 flex flex-col gap-12">
        {cards.map((node, i) => (
          <div key={i} class="card-wrapper perspective-500">
            <div class="card rounded-[24px] bg-cover bg-center h-[98vh] mb-[35vh] overflow-hidden border border-white/10">
              {node}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
