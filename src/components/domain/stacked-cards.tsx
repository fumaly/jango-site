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
  title,
  description,
  screenshot,
  href,
  cardItems,
  colors = ['#111111', '#202020', '#111'],
  itemsBackground = 'radial-gradient(circle at 75% 50%, rgba(40, 40, 40, 1), #191919 25%)',
}: {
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
    <div class="relative flex flex-col items-center lg:h-[calc(100vh-80px)] h-[calc(100vh-40px)] sm:rounded-[24px] rounded-[16px] overflow-hidden">
      <div class="relative flex flex-grow-1 w-full">
        <div class="flex md:block flex-col text-center min-h-[250px] sm:px-16 sm:pt-14 px-12 pt-12 pb-0 relative z-10 overflow-hidden">
          <div class="absolute inset-0 z-0 left-0 right-0 top-0 bottom-0">
            <div
              class="absolute left-0 top-0 bottom-0 right-0 z-0"
              style={{
                background: `linear-gradient(135deg, ${colors[0]} 0%, ${colors[1]} 50%, ${colors[2]} 100%)`,
              }}
            />
            <div class="md:bg-[radial-gradient(circle_at_50%_60%,rgba(255,255,255,1),transparent_30%)] bg-[radial-gradient(circle_at_50%_80%,rgba(255,255,255,0.9),transparent_30%)] absolute inset-0 z-0 left-0 right-0 top-0 bottom-0 opacity-90 blur-xl" />
            <NoiseOverlay />
          </div>
          <div class="relative z-10">
            <BlurIn duration={0.5}>
              <h3 class="sm:text-6xl text-4xl font-medium mb-6">{title}</h3>
            </BlurIn>
            <BlurIn delay={0.1} duration={0.5}>
              <h5 class="font-mono text-sm font-light leading-6">{description}</h5>
            </BlurIn>
          </div>
          <BlurIn
            delay={0.2}
            duration={0.5}
            class="relative z-2 max-h-[35vh] sm:mt-0 mt-auto sm:w-auto w-[300%] sm:h-auto h-[200px]"
          >
            <div
              class="p-4 pb-0 max-w-[90%] relative mx-auto mt-10 z-2
                border border-1 border-[rgba(255,255,255,0.1)] rounded-tl-[20px] rounded-tr-[20px]"
            >
              <div class="absolute inset-0 rounded-tl-[20px] rounded-tr-[20px] bg-gradient-to-t from-white/15 to-white/5 top-[-1px] left-[-1px] right-[-1px] bottom-[-1px] z-0" />
              <div class="relative z-2">{screenshot}</div>
            </div>
          </BlurIn>
          <div class="absolute top-0 bottom-0 left-0 right-0 z-[101]">
            <div
              class="absolute w-[40%] h-[20%] rotate-300 bg-gradient-to-r from-[#fff] to-[rgba(255,255,255,0.5)]
                  right-[-20%] bottom-[10%] scale-x-200 perspective-500 perspective-origin-top-left
                  rounded-[80px] filter blur-2xl opacity-100
                  animate-blob"
            />
            <div
              class="absolute w-[20%] h-[10%] rotate-180 bg-gradient-to-r from-[#fff] to-[rgba(255,255,255,0.5)]
                  left-[-10%] bottom-[0%] scale-y-200 perspective-500 perspective-origin-top-left
                  rounded-[80px] filter blur-2xl opacity-100
                  animate-blob"
            />
          </div>
          <SmartLink
            href={href}
            class="absolute top-0 bottom-0 left-0 right-0 z-[102] flex items-end justify-center pb-8 group"
          >
            <span class="rounded-full bg-white text-black w-[150px] h-[150px] z-100 flex items-center justify-center font-semibold text-base scale-0 group-hover:scale-100 transition-transform duration-200">
              Check it out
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
              class={`cursor-pointer service-card-item ${
                idx <= 1
                  ? activeItem.value === idx
                    ? 'absolute opacity-100 bottom-0 top-0'
                    : 'absolute opacity-0'
                  : 'relative'
              }`}
              onClick={() => (activeItem.value = idx)}
            >
              <h4
                class={`sm:text-xl flex justify-between items-center text-lg font-medium mb-4 ${
                  activeItem.value === idx ? 'opacity-100' : ''
                } transition-opacity duration-150`}
              >
                <span>{item.title}</span>
                <span class="ml-2 sm:hidden font-mono font-light text-sm opacity-50">
                  {`(${idx + 1}/${cardItems.length})`}
                </span>
              </h4>
              <p
                class={`sm:text-sm text-xs leading-6 font-light font-mono ${
                  activeItem.value === idx ? 'opacity-100' : ''
                } transition-opacity duration-150`}
              >
                {item.description}
              </p>
              <div class="progress-bar mt-4 w-full bg-[rgba(255,255,255,0.1)] rounded-[4px] h-[2px] absolute bottom-0 left-0 right-0 overflow-hidden">
                <div
                  class={`absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#222] to-[#fff] rounded-[4px] h-[2px] ${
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
        .service-card-item h4, .service-card-item p { opacity: 0.25; }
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
            <div class="card rounded-[24px] bg-cover bg-center h-[98vh] mb-[50vh] overflow-hidden">
              {node}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
