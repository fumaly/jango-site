import { state } from 'jango-web';
import { BlurIn } from '../animations/reveal';
import { debounce } from '../../lib/dom';
import { useMountEffect } from '../../lib/mount';

interface CardMetadata {
  icon: string;
  title: string;
  description: string;
}

interface FeatureCardsProps {
  className?: string;
  cards: CardMetadata[];
  containerHeight?: number;
  enableHover?: boolean;
}

const BASE_ROTATIONS = [0, -5, 5];

/**
 * Port of the marketing `FeatureCards`. Desktop: an arc of tilted cards that
 * straighten and push siblings apart on hover. Mobile: a scroll-snap carousel
 * with prev/next buttons and autoplay. The original drives this with GSAP and
 * Embla; this port computes the transforms the same way and animates them
 * with CSS transitions.
 */
export function FeatureCards({
  className = '',
  cards = [],
  containerHeight = 350,
  enableHover = false,
}: FeatureCardsProps) {
  const hoveredIdx = state<number | null>(null);
  const isMobile = state(false);
  const containerWidth = state<number | null>(null);
  const transformStyles = state<string[]>(
    cards.map((_, i) => `rotate(0deg) translate(${(i - (cards.length - 1) / 2) * 200}px)`),
  );
  const selectedSnap = state(0);

  const computeStyles = () => {
    const width = window.innerWidth;
    isMobile.value = width <= 1080;
    containerWidth.value = width;

    let xOffset = 300;
    if (width < 1200) {
      xOffset = 200;
    } else if (width < 1500) {
      xOffset = 100;
    }

    const styles: string[] = [];
    const centerIdx = Math.floor(cards.length / 2);
    const spacing = (width - xOffset) / (cards.length + 1);
    cards.forEach((_, i) => {
      const offsetFromCenter = i - centerIdx;
      const rotation =
        BASE_ROTATIONS[Math.abs(offsetFromCenter) % BASE_ROTATIONS.length];
      const translationX = offsetFromCenter * spacing;
      styles.push(`rotate(${rotation}deg) translate(${translationX}px)`);
    });
    transformStyles.value = styles;
  };

  useMountEffect(() => {
    computeStyles();
    const onResize = debounce(computeStyles, 100);
    window.addEventListener('resize', onResize);

    // Mobile autoplay
    let interval: ReturnType<typeof setInterval> | undefined;
    if (window.innerWidth <= 1080) {
      interval = setInterval(() => {
        selectedSnap.value = (selectedSnap.value + 1) % cards.length;
      }, 2500);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      if (interval) clearInterval(interval);
    };
  });

  const styleFor = (idx: number) => {
    const base = transformStyles.value[idx] ?? 'none';
    if (!enableHover || hoveredIdx.value === null) return base;
    if (idx === hoveredIdx.value) {
      return base.replace(/rotate\([^)]*\)/, 'rotate(0deg)');
    }
    const offsetX = idx < hoveredIdx.value ? -160 : 160;
    const match = base.match(/translate\(([-0-9.]+)px\)/);
    if (match) {
      const newX = parseFloat(match[1]) + offsetX;
      return base.replace(/translate\(([-0-9.]+)px\)/, `translate(${newX}px)`);
    }
    return base;
  };

  const cardBody = (card: CardMetadata, idx: number, hovered: boolean) => (
    <div class="feature-border-glow flex w-full h-full rounded-[24px]">
      <div class="feature-card-container flex relative w-full h-full rounded-[24px] overflow-hidden">
        <div
          class="light-rays"
          style={{ opacity: hovered ? '0.6' : '0', transition: 'opacity 0.3s ease' }}
        />
        <div
          class={`flex flex-col justify-center w-full h-full text-white z-10 feature-card-content ${hovered ? 'hovered' : ''}`}
        >
          <div class="w-[75px] h-[75px] aspect-square self-center mb-5 mt-5">
            <img src={card.icon} alt={card.title} class="w-full h-full" />
          </div>
          <h3 class="text-xl font-semibold mb-2">{card.title}</h3>
          <p class="opacity-80 text-sm font-mono leading-6 font-light">
            {card.description}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div
      class={`relative flex items-center justify-center ${className}`}
      style={{
        width: isMobile.value ? '100%' : (containerWidth.value ?? '100%'),
        height: isMobile.value ? '100%' : containerHeight,
      }}
    >
      {!isMobile.value &&
        cards.map((card, idx) => (
          <div
            key={idx}
            class={`feature-card absolute w-[350px] aspect-square overflow-hidden text-center ${
              enableHover ? 'cursor-default' : ''
            }`}
            style={{
              transform: styleFor(idx),
              transition:
                'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)',
              zIndex: hoveredIdx.value === idx ? 20 : 10,
            }}
            onMouseEnter={() => {
              if (enableHover) hoveredIdx.value = idx;
            }}
            onMouseLeave={() => {
              hoveredIdx.value = null;
            }}
          >
            <BlurIn
              class="flex w-full h-full"
              delay={idx * 0.1}
              distance={100}
              duration={0.4}
            >
              {cardBody(card, idx, hoveredIdx.value === idx)}
            </BlurIn>
          </div>
        ))}

      {isMobile.value && (
        <div class="relative w-full h-full mx-auto">
          <div
            class="overflow-hidden"
            style={{
              display: 'flex',
              touchAction: 'pan-x',
              scrollSnapType: 'x mandatory',
              overflowX: 'auto',
            }}
          >
            {cards.map((card, index) => (
              <div
                key={index}
                class="flex-none p-2 md:max-w-[460px] sm:max-w-[400px] max-w-[380px] w-full"
                style={{ scrollSnapAlign: 'center' }}
              >
                <div
                  class={`feature-card flex w-full aspect-square overflow-hidden text-center rounded-[24px] transition-opacity duration-300 ${
                    selectedSnap.value === index ? 'opacity-100' : 'opacity-60'
                  } ${selectedSnap.value === index ? 'hovered' : ''}`}
                >
                  {cardBody(card, index, selectedSnap.value === index)}
                </div>
              </div>
            ))}
          </div>
          <div class="flex justify-between items-center mt-4 px-8">
            <div class="flex items-center space-x-2">
              <button
                onClick={() => {
                  selectedSnap.value =
                    (selectedSnap.value - 1 + cards.length) % cards.length;
                }}
                class="border-1 border-white/20 rounded-full cursor-pointer hover:bg-white/10 transition-colors duration-300 bg-transparent"
                aria-label="Previous feature"
              >
                <svg
                  class="w-8 h-8 p-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                onClick={() => {
                  selectedSnap.value = (selectedSnap.value + 1) % cards.length;
                }}
                class="border-1 border-white/20 rounded-full cursor-pointer hover:bg-white/10 transition-colors duration-300 bg-transparent"
                aria-label="Next feature"
              >
                <svg
                  class="w-8 h-8 p-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
            <div class="font-mono text-sm opacity-50">
              {`${selectedSnap.value + 1} / ${cards.length}`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
