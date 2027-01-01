import { useHead } from 'jango-web';
import { Header } from '../components/domain/header';
import { Footer } from '../components/domain/footer';
import { BlurIn, ScrollReveal } from '../components/animations/reveal';
import { SectionSubheading } from '../components/domain/section-subheading';
import { SmartLink } from '../components/smart-link';
import { DOC_MENU_ITEMS } from '../lib/nav';

export const metadata = {
  title: 'Examples — Jango',
  description:
    'Runnable Jango examples from the repository: basic pages, interactivity, full-stack data loading, API routes and forms.',
};

/**
 * The examples gallery mirrors nextjs.org/examples: a grid of cards that link
 * straight into the repository.
 */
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
    <div class="min-h-screen flex flex-col bg-bg">
      <Header
        menuItems={DOC_MENU_ITEMS}
        activeId="examples"
        variant="menu"
        breadcrumb="Examples"
      />

      <main class="flex-1">
        <div class="mx-auto max-w-[1100px] px-5 sm:px-6 lg:px-10 pt-10 sm:pt-20 pb-16 sm:pb-24">
          <SectionSubheading>Examples</SectionSubheading>
          <ScrollReveal
            ElementTag="h1"
            className="font-medium md:text-6xl text-4xl leading-[1.05] mb-6"
            enableBlur
          >
            Copy an example. Ship something today.
          </ScrollReveal>
          <BlurIn delay={0.2}>
            <p class="font-mono text-sm opacity-70 leading-6 font-light max-w-2xl mb-16">
              <span>
                Every example lives in the Jango repository, installs with one command and runs against the published package. Clone it, run <code>jango dev</code>, and start editing.
              </span>
            </p>
          </BlurIn>

          <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {EXAMPLES.map((example, index) => (
              <BlurIn key={example.title} delay={0.1 + index * 0.08} duration={0.7} distance={20}>
                <a
                  href={example.href}
                  target="_blank"
                  rel="noreferrer"
                  class="group block h-full rounded-[24px] border border-white/10 hover:border-white/25 transition-colors overflow-hidden"
                >
                  <div class="p-7 flex flex-col h-full">
                    <div class="flex items-center justify-between mb-6">
                      <span class="font-mono text-xs px-3 py-1 rounded-full border border-white/15 text-white/60">
                        {example.title}
                      </span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        class="w-4 h-4 text-white/30 group-hover:text-white transition-colors"
                      >
                        <path d="M7 17 17 7M17 7H8m9 0v9" />
                      </svg>
                    </div>
                    <p class="text-sm leading-6 opacity-80 mb-6">{example.description}</p>
                    <div class="mt-auto flex flex-wrap gap-2">
                      {example.tags.map((tag) => (
                        <span
                          key={tag}
                          class="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded bg-white/8 text-white/50"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </a>
              </BlurIn>
            ))}
          </div>

          <div class="mt-16 text-center">
            <BlurIn delay={0.3}>
              <SmartLink
                href="/docs/getting-started/quick-start"
                class="inline-block btn bg-white text-black font-bold pt-5 pb-5 pl-6 pr-6 rounded-[20px] hover:scale-[0.98] transition-transform duration-100"
              >
                Read the quick start
              </SmartLink>
            </BlurIn>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
