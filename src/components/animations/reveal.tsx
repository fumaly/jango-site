import type { Props } from 'jango-web';
import { childrenToText } from '../../lib/children';

/**
 * Port of the marketing `BlurIn` / `AnimatedContent` / `ScaleOnScroll` /
 * `ScrollReveal` / `WordByWord` components.
 *
 * They render nothing but static data attributes; `src/lib/anim.ts` (loaded
 * in the browser) applies the initial state and animates when the element
 * enters the viewport. Static attributes keep SSR and hydration in agreement,
 * so no DOM lookups can drift.
 */

export interface RevealProps {
  children: Props['children'];
  className?: string;
  distance?: number;
  direction?: 'vertical' | 'horizontal';
  reverse?: boolean;
  duration?: number;
  delay?: number;
  initialOpacity?: number;
  scale?: number;
  threshold?: number;
  rootMargin?: string;
  style?: Record<string, string>;
  ElementTag?: string;
}

export function BlurIn({
  children,
  className = '',
  distance = 0,
  direction = 'vertical',
  reverse = false,
  duration = 1.8,
  delay = 0,
  initialOpacity = 0,
  scale = 1,
  threshold = 0.1,
  style,
}: RevealProps) {
  return (
    <div
      data-anim="blur"
      data-distance={String(distance)}
      data-direction={direction}
      data-reverse={reverse ? '1' : '0'}
      data-duration={String(duration)}
      data-delay={String(delay)}
      data-opacity={String(initialOpacity)}
      data-scale={String(scale)}
      data-threshold={String(threshold)}
      class={`reveal-hidden ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

export function AnimatedContent(props: RevealProps) {
  return BlurIn({ ...props, duration: props.duration ?? 1.2 });
}

export function ScaleOnScroll({
  children,
  className = '',
  style,
}: RevealProps) {
  return (
    <div data-anim="scale" class={className} style={style}>
      {children}
    </div>
  );
}

export function ScrollReveal({
  children,
  className = '',
  ElementTag = 'p',
  enableBlur = true,
  blurStrength = 4,
  threshold = 0.1,
  style,
}: RevealProps & { enableBlur?: boolean; blurStrength?: number }) {
  const text = childrenToText(children);
  const words = text.split(/(\s+)/).filter((w) => w.length > 0);
  const Tag = ElementTag as 'p';

  return (
    <div
      data-anim="scroll-words"
      data-blur={enableBlur ? '1' : '0'}
      data-blur-strength={String(blurStrength)}
      data-threshold={String(threshold)}
      style={style}
    >
      <Tag class={className}>
        {words.map((word, i) =>
          word.match(/^\s+$/) ? (
            word
          ) : (
            <span class="word inline-block" key={i}>
              {word}
            </span>
          ),
        )}
      </Tag>
    </div>
  );
}

export function WordByWord({ children }: { children: Props['children'] }) {
  const text = childrenToText(children);
  const words = text.split(' ');

  return (
    <span data-anim="words" data-stagger="0.15" data-duration="0.85">
      {words.map((word, i) => (
        <span
          key={i}
          class="word"
          style={{ display: 'inline-block', marginRight: '0.25em' }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
