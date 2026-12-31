import { childrenToText } from '../../lib/children';

export function SectionSubheading({
  children,
  index,
  tone = 'dark',
}: {
  children: unknown;
  index?: string;
  tone?: 'dark' | 'light';
  typingSpeed?: number;
}) {
  const text = childrenToText(children);
  const labelColor =
    tone === 'light' ? 'text-[var(--color-ink)]/55' : 'text-[var(--color-muted)]';
  const accentColor =
    tone === 'light' ? 'text-[var(--color-ink)]' : 'text-[var(--primary-color)]';

  return (
    <div
      class={`mb-6 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] ${labelColor}`}
    >
      {index ? (
        <span class={accentColor}>{index}</span>
      ) : (
        <span
          class={`inline-block h-1.5 w-1.5 ${
            tone === 'light'
              ? 'bg-[var(--color-ink)]'
              : 'bg-[var(--primary-color)]'
          }`}
        />
      )}
      <span class="text-current opacity-80">{text}</span>
      <span class="h-px flex-1 bg-current opacity-15" />
    </div>
  );
}
