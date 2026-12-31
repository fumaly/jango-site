import { useHead } from 'jango-web';
import { Header } from '../components/domain/header';
import { Footer } from '../components/domain/footer';
import { BlurIn, ScrollReveal } from '../components/animations/reveal';
import { SectionSubheading } from '../components/domain/section-subheading';
import { PrimaryButton } from '../components/buttons/buttons';
import { DOC_MENU_ITEMS } from '../lib/nav';

export const metadata = {
  title: 'Examples — Jango',
  description:
    'Runnable Jango examples from the repository: basic pages, interactivity, full-stack data loading, API routes and forms.',
};

const EXAMPLES = [
  {
    title: 'basic',
    description: 'The smallest possible Jango app: a page, a stylesheet, a dev server.',
    tags: ['pages', 'app shell'],
    href: 'https://github.com/fumaly/jango/tree/main/examples/basic',
  },
  {
    title: 'interactive',
    description: 'Reactive counters and inputs driven by state() and effects.',
    tags: ['reactivity', 'events'],
    href: 'https://github.com/fumaly/jango/tree/main/examples/interactive',
  },
  {
    title: 'fullstack',
    description: 'Loaders, nested layouts, server actions and forms in one app.',
    tags: ['loaders', 'actions', 'layouts'],
    href: 'https://github.com/fumaly/jango/tree/main/examples/fullstack',
  },
  {
    title: 'api',
    description: 'API routes returning standard Request/Response payloads.',
    tags: ['api routes', 'json'],
    href: 'https://github.com/fumaly/jango/tree/main/examples/api',
  },
  {
    title: 'dashboard',
    description: 'Nested layouts with loading boundaries and route-level data.',
    tags: ['layouts', 'loading', 'loaders'],
    href: 'https://github.com/fumaly/jango/tree/main/examples/dashboard',
  },
  {
    title: 'forms',
    description: 'Progressive forms with server actions, validation and redirects.',
    tags: ['forms', 'server actions'],
    href: 'https://github.com/fumaly/jango/tree/main/examples/forms',
  },
];

export default function Examples() {
  useHead({
    title: 'Examples — Jango',
    description: metadata.description,
  });

  return (
    <div class="flex min-h-screen flex-col bg-bg">
      <Header
        menuItems={DOC_MENU_ITEMS}
        activeId="examples"
        variant="menu"
        breadcrumb="Examples"
      />

      <main class="flex-1">
        <div class="border-b border-white/10">
          <div class="mx-auto max-w-[1440px] px-5 pt-16 pb-14 sm:px-8 sm:pt-20 lg:px-10">
            <SectionSubheading index="00">Examples</SectionSubheading>
            <ScrollReveal
              ElementTag="h1"
              className="max-w-4xl font-display text-5xl font-medium leading-[0.95] tracking-[-0.055em] sm:text-6xl lg:text-7xl"
              enableBlur
            >
              Copy an example. Ship something today.
            </ScrollReveal>
            <BlurIn delay={0.2}>
              <p class="mt-6 max-w-2xl font-mono text-[11px] font-light leading-6 text-[var(--color-muted)] sm:text-[12px]">
                Every example lives in the Jango repository, installs with one
                command and runs against the published package. Clone it, run{' '}
                <code>jango dev</code>, and start editing.
              </p>
            </BlurIn>
          </div>
        </div>

        <div class="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div class="mb-6 flex items-center justify-between border-b border-white/10 pb-3">
            <span class="eyebrow">Example index</span>
            <span class="eyebrow text-white/30">06 repos / runnable</span>
          </div>

          <div class="grid border-l border-t border-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {EXAMPLES.map((example, index) => (
              <BlurIn key={example.title} delay={0.06 + index * 0.07} duration={0.7} distance={16} className="h-full">
                <a
                  href={example.href}
                  target="_blank"
                  rel="noreferrer"
                  class="group flex h-full min-h-[300px] flex-col border-r border-b border-white/10 bg-[var(--color-surface)] p-7 transition-colors hover:bg-[#0f2117]"
                >
                  <div class="flex items-center justify-between">
                    <span class="font-mono text-[10px] tracking-[0.18em] text-[var(--primary-color)]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span class="font-mono text-sm text-white/30 transition-colors group-hover:text-[var(--primary-color)]">
                      -&gt;
                    </span>
                  </div>

                  <h2 class="mt-12 font-display text-3xl font-medium leading-none tracking-[-0.04em] sm:text-4xl">
                    {example.title}
                  </h2>
                  <p class="mt-4 max-w-sm font-mono text-[11px] font-light leading-6 text-[var(--color-muted)]">
                    {example.description}
                  </p>

                  <div class="mt-auto flex flex-wrap gap-2 border-t border-white/10 pt-5">
                    {example.tags.map((tag) => (
                      <span
                        key={tag}
                        class="border border-white/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white/40"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </a>
              </BlurIn>
            ))}
          </div>

          <div class="mt-14">
            <BlurIn delay={0.25}>
              <PrimaryButton href="/docs/getting-started/quick-start">
                Read the quick start
              </PrimaryButton>
            </BlurIn>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
