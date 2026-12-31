import { BlurIn } from '../animations/reveal';
import { SectionSubheading } from './section-subheading';

interface CardMetadata {
  icon: string;
  title: string;
  description: string;
}

interface FeatureCardsProps {
  className?: string;
  cards: CardMetadata[];
}

export function FeatureCards({ className = '', cards = [] }: FeatureCardsProps) {
  return (
    <div class={`w-full ${className}`}>
      <div class="mb-10 grid gap-6 lg:grid-cols-[1fr_0.7fr] lg:items-end">
        <div>
          <SectionSubheading index="02">The runtime</SectionSubheading>
          <h2 class="max-w-2xl font-display text-4xl font-medium leading-[1.02] tracking-[-0.04em] sm:text-5xl">
            Everything is part of the runtime.
          </h2>
        </div>
        <p class="max-w-md font-mono text-[12px] font-light leading-6 text-[var(--color-muted)] lg:justify-self-end">
          Seven capabilities, one dependency graph. No adapter layer, no
          framework-of-the-week integration, no hidden package tree.
        </p>
      </div>

      <div class="border-t border-white/12">
        {cards.map((card, idx) => (
          <BlurIn key={card.title} delay={0.04 + idx * 0.05} duration={0.7} distance={12}>
            <article class="group grid grid-cols-[28px_1fr] items-start gap-x-4 gap-y-2 border-b border-white/10 py-6 transition-colors hover:bg-white/[0.02] md:grid-cols-[56px_minmax(200px,280px)_1fr_100px] md:items-center md:gap-6 md:py-7">
              <span class="pt-0.5 font-mono text-[10px] tracking-[0.18em] text-[var(--primary-color)]">
                {String(idx + 1).padStart(2, '0')}
              </span>

              <div class="flex items-center gap-3">
                <img
                  src={card.icon}
                  alt=""
                  class="h-4 w-4 shrink-0 opacity-60 transition-opacity group-hover:opacity-100"
                />
                <h3 class="font-display text-xl font-medium leading-tight tracking-[-0.03em] text-white sm:text-2xl">
                  {card.title}
                </h3>
              </div>

              <p class="col-start-2 max-w-xl font-mono text-[11px] font-light leading-5 text-[var(--color-muted)] md:col-start-auto sm:text-[12px] sm:leading-6">
                {card.description}
              </p>

              <span class="col-start-2 hidden items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-white/30 transition-colors group-hover:text-[var(--primary-color)] md:col-start-auto md:flex md:justify-end">
                inspect <span aria-hidden="true">-&gt;</span>
              </span>
            </article>
          </BlurIn>
        ))}
      </div>
    </div>
  );
}
