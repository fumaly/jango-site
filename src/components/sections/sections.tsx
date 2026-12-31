import { state } from 'jango-web';
import { BlurIn, ScrollReveal } from '../animations/reveal';
import { CountUp } from '../animations/count-up';
import { PrimaryButton, SecondaryButton } from '../buttons/buttons';
import { SectionSubheading } from '../domain/section-subheading';
import { StaticCodeEditor } from '../domain/static-code-editor';
import { ServiceCard, StackedCards } from '../domain/stacked-cards';
import { TemplateFan } from '../domain/template-fan';

/* ------------------------------------------------------------------ */
/* Brands                                                              */
/* ------------------------------------------------------------------ */

const TECH_LOGOS = [
  {
    label: 'Node.js',
    href: 'https://nodejs.org',
    path:
      'M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z M19.099,13.993 c0-1.9-1.284-2.406-3.987-2.763c-2.731-0.361-3.009-0.548-3.009-1.187c0-0.528,0.235-1.233,2.258-1.233 c1.807,0,2.473,0.389,2.747,1.607c0.024,0.115,0.129,0.199,0.247,0.199h1.141c0.071,0,0.138-0.031,0.186-0.081 c0.048-0.054,0.074-0.123,0.067-0.196c-0.177-2.098-1.571-3.076-4.388-3.076c-2.508,0-4.004,1.058-4.004,2.833 c0,1.925,1.488,2.457,3.895,2.695c2.88,0.282,3.103,0.703,3.103,1.269c0,0.983-0.789,1.402-2.642,1.402 c-2.327,0-2.839-0.584-3.011-1.742c-0.02-0.124-0.126-0.215-0.253-0.215h-1.137c-0.141,0-0.254,0.112-0.254,0.253 c0,1.482,0.806,3.248,4.655,3.248C17.501,17.007,19.099,15.91,19.099,13.993z',
  },
  {
    label: 'TypeScript',
    href: 'https://www.typescriptlang.org',
    path:
      'M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z',
  },
  {
    label: 'esbuild',
    href: 'https://esbuild.github.io',
    path:
      'M12 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0zM6.718 5.282L13.436 12l-6.718 6.718-2.036-2.036L9.364 12 4.682 7.318zm7.2 0L20.636 12l-6.718 6.718-2.036-2.036L16.564 12l-4.682-4.682z',
  },
  {
    label: 'Vitest',
    href: 'https://vitest.dev',
    path:
      'M11.545 23.3a.613.613 0 0 1-.895.197L.252 15.936A.61.61 0 0 1 0 15.439V6.325c0-.502.569-.792.975-.497l6.358 4.624c.594.433 1.432.25 1.793-.39L14.393.7a.62.62 0 0 1 .535-.314h8.455a.613.613 0 0 1 .537.916z',
  },
  {
    label: 'npm',
    href: 'https://www.npmjs.com',
    path:
      'M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z',
  },
  {
    label: 'pnpm',
    href: 'https://pnpm.io',
    path:
      'M0 0v7.5h7.5V0zm8.25 0v7.5h7.498V0zm8.25 0v7.5H24V0zM2 2h3.5v3.5H2zm8.25 0h3.498v3.5H10.25zm8.25 0H22v3.5h-3.5zM8.25 8.25v7.5h7.498v-7.5zm8.25 0v7.5H24v-7.5zm2 2H22v3.5h-3.5zM0 16.5V24h7.5v-7.5zm8.25 0V24h7.498v-7.5zm8.25 0V24H24v-7.5z',
  },
  {
    label: 'GitHub',
    href: 'https://github.com',
    path:
      'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  {
    label: 'Biome',
    href: 'https://biomejs.dev',
    path:
      'm12 1.608-5.346 9.259a12.069 12.069 0 0 1 6.326-.219l1.807.426-1.7 7.208-1.809-.427c-2.224-.524-4.361.644-5.264 2.507l-1.672-.809c1.276-2.636 4.284-4.232 7.364-3.505l.847-3.592A10.211 10.211 0 0 0 0 22.392h24L12 1.608Z',
  },
];

export function BrandsSection() {
  return (
    <div class="w-full max-w-[1440px] px-5 sm:px-8 lg:px-10">
      <div class="flex flex-wrap items-end justify-between gap-3 border-t border-white/10 pt-5">
        <span class="eyebrow">Powered by / open ecosystem</span>
        <span class="eyebrow text-white/30">08 tools / zero lock-in</span>
      </div>
      <div class="mt-4 grid grid-cols-2 border-l border-t border-white/10 sm:grid-cols-4 xl:grid-cols-8">
        {TECH_LOGOS.map((logo) => (
          <a
            href={logo.href}
            target="_blank"
            rel="noreferrer"
            class="group flex flex-col items-start gap-4 border-b border-r border-white/10 px-4 py-5 transition-colors hover:bg-white/[0.035] sm:px-5 sm:py-6"
          >
            <svg
              viewBox="0 0 24 24"
              role="img"
              aria-label={logo.label}
              class="h-7 w-7 fill-white/45 text-white/45 transition-colors group-hover:fill-[var(--primary-color)] group-hover:text-[var(--primary-color)]"
            >
              <path d={logo.path} />
            </svg>
            <span class="font-mono text-[9px] uppercase tracking-[0.18em] text-white/35 transition-colors group-hover:text-white/80">
              {logo.label}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

/**
 * Jango's own tooling: the framework runtime, the CLI and the scaffolder.
 */
export function ProductsSection() {
  return (
    <>
      <div class="mx-auto w-full max-w-[1440px] px-5 pt-24 sm:px-8 lg:px-10">
        <div class="grid gap-6 border-t border-white/10 pt-6 lg:grid-cols-[1fr_0.6fr] lg:items-end">
          <div>
            <SectionSubheading index="03">Products</SectionSubheading>
            <h2 class="max-w-3xl font-display text-4xl font-medium leading-[1.02] tracking-[-0.04em] sm:text-5xl">
              The runtime is the toolchain.
            </h2>
          </div>
          <p class="max-w-md font-mono text-[12px] font-light leading-6 text-[var(--color-muted)] lg:justify-self-end">
            Jango ships its own compiler, renderer, router and dev server,
            assembled into one runtime with a single esbuild dependency.
            Explore the tools that power every Jango app.
          </p>
        </div>
      </div>
      <StackedCards
        cards={[
          <ServiceCard
            index="01 / RUNTIME"
            title="Jango runtime"
            description="JSX components, fine-grained reactivity, SSR and hydration in one dependency-free runtime."
            href="/docs/getting-started/introduction"
            colors={['#153826', '#102a1c', '#091810']}
            screenshot={<TerminalShot title="jango-web" lines={[
              '$ npm i jango-web',
              'added 1 package (esbuild) in 2s',
              '$ node -e "console.log(typeof jango)"',
              'object',
            ]} />}
            cardItems={[
              {
                title: 'Own JSX runtime',
                description:
                  'TSX compiles to jsx/jsxs calls from jango-web/jsx-runtime. React is not involved.',
              },
              {
                title: 'Fine-grained reactivity',
                description:
                  'state, effect, memo and computed drive DOM patches — no virtual DOM diffing of your whole tree.',
              },
              {
                title: 'Deterministic SSR',
                description:
                  'renderToString plus streaming shells and hydration onto the served HTML.',
              },
            ]}
          />,
          <ServiceCard
            index="02 / CLI"
            title="jango CLI"
            description="Dev server, production builds, route inspection and upgrade tooling — one binary."
            href="/docs/api/cli"
            colors={['#20352a', '#2d4d3d', '#0b1812']}
            screenshot={<TerminalShot title="jango" lines={[
              '$ jango routes',
              '/                  page',
              '/docs/*path        page (catch-all)',
              '/api/stats         api',
              '$ jango build && jango start',
              'ready on :3000',
            ]} />}
            cardItems={[
              {
                title: 'jango dev',
                description:
                  'In-memory client builds, hot-imported SSR bundles and live-reload over a dependency-free WebSocket.',
              },
              {
                title: 'jango build',
                description:
                  'Code-split client build, hashed assets and a self-contained server bundle.',
              },
              {
                title: 'jango routes / inspect',
                description:
                  'Print the resolved route table or full route and action metadata as JSON.',
              },
            ]}
          />,
          <ServiceCard
            index="03 / SCAFFOLD"
            title="create-jango-app"
            description="Scaffold a project from the official templates: minimal, dashboard, blog or forms."
            href="/templates"
            colors={['#0d1c14', '#152b1f', '#07110c']}
            screenshot={<TerminalShot title="create-jango-app" lines={[
              '$ npm create jango-app@latest my-app',
              '✔ template › minimal',
              '✔ installed 1 dependency',
              '$ cd my-app && npm run dev',
              'jango dev ready on localhost:3000',
            ]} />}
            cardItems={[
              {
                title: 'Four templates',
                description:
                  'Start from minimal, dashboard, blog or forms — each type-checks against the published types.',
              },
              {
                title: 'Zero-config start',
                description:
                  'The scaffold includes jango.config.ts, tsconfig and a dev script that just runs.',
              },
              {
                title: 'Upgrade path',
                description:
                  'jango upgrade keeps generated files in sync with new framework versions.',
              },
            ]}
          />,
        ]}
      />
    </>
  );
}

/**
 * Terminal-style product screenshot rendered as Jango VNodes (no images).
 */
export function TerminalShot({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div class="min-h-[180px] overflow-hidden border border-white/12 bg-[#07110c]">
      <div class="flex items-center justify-between border-b border-white/10 bg-[#0b1811] px-4 py-2.5">
        <span class="font-mono text-[8px] uppercase tracking-[0.12em] text-white/45 sm:text-[9px] sm:tracking-[0.16em]">
          {title}
        </span>
        <span class="shrink-0 font-mono text-[8px] uppercase tracking-[0.12em] text-[var(--primary-color)] sm:text-[9px] sm:tracking-[0.16em]">
          shell / live
        </span>
      </div>
      <div class="p-3 text-left font-mono text-[9px] leading-4 sm:p-4 sm:text-[11px] sm:leading-5">
        {lines.map((line, i) => (
          <div
            key={i}
            class={
              line.startsWith('$')
                ? 'text-[var(--primary-color)]'
                : 'text-white/45'
            }
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Enterprise                                                          */
/* ------------------------------------------------------------------ */

const ENTERPRISE_CARDS = [
  {
    title: 'A runtime small enough to read end to end',
  },
  {
    title: 'MIT licensed, forkable, self-hostable',
  },
  {
    title: 'TypeScript types published with every release',
  },
  {
    title: 'Integration tests pack real tarballs on every run',
  },
  {
    title: 'Plain CSS and standard Request/Response — no lock-in',
  },
  {
    title: 'Deploy on any Node 22+ host',
  },
];

export function EnterpriseSection({ className = '' }: { className?: string }) {
  return (
    <div class={`relative z-10 bg-[var(--color-paper)] text-[var(--color-ink)] paper-grid ${className}`}>
      <div class="flex justify-center">
        <div class="container relative md:px-0 px-5">
          <div class="grid md:grid-cols-[60%_10%_30%] sm:grid-cols-[60%_5%_35%] grid-rows-[auto] gap-0">
            <div>
              <SectionSubheading index="04" tone="light">Open source, production ready</SectionSubheading>
              <ScrollReveal
                ElementTag="h2"
                className="mb-4 max-w-[18ch] font-display text-4xl font-medium leading-[0.98] tracking-[-0.05em] sm:text-3xl md:text-5xl"
                enableBlur
              >
                A framework you can hold entirely in your head
              </ScrollReveal>
            </div>
            <span></span>
            <ScrollReveal
              className="font-mono text-sm leading-6 font-light text-[var(--color-ink)]/65 sm:pt-10 pt-4"
              ElementTag="p"
              enableBlur
            >
              Jango is built as a pnpm monorepo with no dependency cycles, a
              documented architecture and a test suite that packs the real
              tarballs on every run. When something breaks, you can read your
              way out.
            </ScrollReveal>
          </div>
        </div>
      </div>
      <div class="flex justify-center">
        <div class="container relative md:px-0 px-5">
          <div class="mt-16 grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-3">
            {ENTERPRISE_CARDS.map((card, index) => (
              <BlurIn
                key={index}
                delay={0.1 + index * 0.1}
                duration={0.8}
                distance={10}
                className="enterprise-card"
              >
                  <div class="relative flex h-full min-h-[220px] w-full max-w-full flex-col justify-between px-8 py-8 text-[var(--color-ink)] md:px-10">
                    <div class="flex items-start justify-between">
                      <span class="font-display text-3xl font-medium leading-none tracking-[-0.06em]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span class="font-mono text-sm text-[var(--color-ink)]/30">+</span>
                    </div>
                    <h3 class="mt-10 text-left text-base font-medium leading-snug m-0 xl:text-xl">
                      {card.title}
                    </h3>
                  </div>
              </BlurIn>
            ))}
          </div>
          <div class="my-20 justify-center flex">
            <BlurIn duration={0.5} delay={0.5}>
              <PrimaryButton href="/docs/architecture">
                Read the architecture
              </PrimaryButton>
            </BlurIn>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Syntax                                                              */
/* ------------------------------------------------------------------ */

export function SyntaxSection({ className = '' }: { className?: string }) {
  return (
    <div class={`flex justify-center ${className}`}>
      <div class="container relative md:px-0 sm:px-8 px-5">
        <div class="grid grid-rows-[auto] md:grid-cols-[36%_10%_54%] grid-cols-[100%_100%] md:gap-0 gap-14">
          <div class="md:sticky md:top-28 md:self-start">
            <SectionSubheading index="05">Syntax</SectionSubheading>
            <ScrollReveal
              ElementTag="h2"
              className="font-display font-medium lg:text-5xl md:text-4xl sm:text-5xl text-[2.75rem] mb-6 lg:leading-[1.02] sm:leading-12 leading-12 tracking-[-0.04em]"
              enableBlur
            >
              Small API. No ceremony.
            </ScrollReveal>
            <BlurIn>
              <p class="font-mono text-[11px] font-light leading-6 text-[var(--color-muted)] sm:text-[12px]">
                component(), state(), effect(). A route is a file, a server
                action is a function. The framework stays out of the way.
              </p>
            </BlurIn>
            <BlurIn>
              <SecondaryButton href="/docs/getting-started/quick-start" className="mt-8">
                Read the syntax guide
              </SecondaryButton>
            </BlurIn>
          </div>
          <span></span>
          <BlurIn distance={250} delay={0.1}>
            <StaticCodeEditor />
          </BlurIn>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Templates (was: courses)                                            */
/* ------------------------------------------------------------------ */

export function TemplatesSection({ className = '' }: { className?: string }) {
  return (
    <div class={`mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10 ${className}`}>
      <div class="border-t border-white/10 pt-12">
        <div class="grid gap-8 lg:grid-cols-[1fr_0.7fr] lg:items-end">
          <div>
            <SectionSubheading index="06">Templates</SectionSubheading>
            <ScrollReveal
              ElementTag="h2"
              className="max-w-3xl font-display text-4xl font-medium leading-[0.98] tracking-[-0.05em] sm:text-6xl lg:text-7xl"
              enableBlur
            >
              Start from a template. Keep the source.
            </ScrollReveal>
          </div>
          <div>
            <ScrollReveal
              className="max-w-md font-mono text-[11px] font-light leading-6 text-[var(--color-muted)] sm:text-[12px]"
              ElementTag="p"
              enableBlur
            >
              Four official starters, generated by create-jango-app and
              type-checked against the published package in CI. No hidden
              generator layer after scaffolding.
            </ScrollReveal>
          </div>
        </div>

        <TemplateFan />

        <BlurIn className="mt-12 flex flex-col items-start gap-3 sm:flex-row sm:items-center" duration={0.5}>
          <PrimaryButton href="/templates">Browse all templates</PrimaryButton>
          <SecondaryButton href="/docs/getting-started/quick-start">
            Read the quick start
          </SecondaryButton>
        </BlurIn>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

export function StatsSection({
  stats,
  className = '',
}: {
  stats: {
    testsCount: number;
    typescriptShare: number;
    runtimeDeps: number;
  } | null;
  className?: string;
}) {
  return (
    <div class={`mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10 ${className}`}>
      <div class="corner-frame overflow-hidden bg-[var(--primary-color)] text-[var(--color-ink)]">
        <div class="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div class="border-b border-[var(--color-ink)]/20 p-7 sm:p-10 lg:border-b-0 lg:border-r lg:p-14">
            <div class="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-ink)]/55">
              <span>07</span>
              <span class="h-px w-10 bg-[var(--color-ink)]/30" />
              <span>Runtime ledger</span>
            </div>
            <h2 class="mt-8 font-display text-5xl font-medium leading-[0.95] tracking-[-0.05em] sm:text-6xl lg:text-7xl">
              Small core.
              <br />
              Serious engineering.
            </h2>
            <p class="mt-8 max-w-sm font-mono text-[11px] leading-6 text-[var(--color-ink)]/60">
              Numbers from the current package and test suite. No badges, no
              synthetic benchmarks &mdash; just what ships.
            </p>
          </div>

          <div class="grid grid-cols-2">
            <div class="col-span-2 border-b border-[var(--color-ink)]/20 p-7 sm:p-10">
              <span class="block font-display text-[5.5rem] font-medium leading-none tracking-[-0.07em] sm:text-[7rem]">
                <CountUp to={stats ? stats.typescriptShare : 0} from={0} duration={1} separator="," />
                <span class="align-top text-3xl sm:text-4xl">%</span>
              </span>
              <span class="mt-3 block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink)]/55">
                TypeScript
              </span>
            </div>

            <div class="border-r border-[var(--color-ink)]/20 p-7 sm:p-10">
              <span class="block font-display text-4xl font-medium leading-none tracking-[-0.05em] sm:text-5xl">
                <CountUp to={stats ? stats.testsCount : 0} from={0} duration={1} separator="," />
              </span>
              <span class="mt-3 block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink)]/55">
                Test cases
              </span>
            </div>

            <div class="p-7 sm:p-10">
              <span class="block font-display text-4xl font-medium leading-none tracking-[-0.05em] sm:text-5xl">
                <CountUp to={stats ? stats.runtimeDeps : 0} from={0} duration={1} separator="," />
              </span>
              <span class="mt-3 block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink)]/55">
                Runtime dep.
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-ink)]/20 px-7 py-4 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--color-ink)]/50 sm:px-10">
          <span>Measured against jango-web 0.4.0</span>
          <span>Updated from repo metadata</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials → design principles from the docs                      */
/* ------------------------------------------------------------------ */

const PRINCIPLES = [
  {
    text: 'The only web development framework you need: it does not depend on React, Vue, Svelte, Next.js, Nuxt, Remix or Vite.',
    author: 'README',
    title: 'github.com/fumaly/jango',
  },
  {
    text: 'Jango ships its own dependency-tracking reactive system. It is small, understandable and independently testable.',
    author: 'Reactivity guide',
    title: 'docs/concepts/reactivity.md',
  },
  {
    text: 'Your TSX compiles to calls to jsx/jsxs imported from jango-web/jsx-runtime. React is not involved.',
    author: 'JSX guide',
    title: 'docs/concepts/jsx.md',
  },
  {
    text: 'Jango ships a practical asset pipeline: plain CSS, a public directory, and hashed build output. It does not invent a CSS language.',
    author: 'Styling guide',
    title: 'docs/concepts/styling-and-assets.md',
  },
];

export function TestimonialsSection() {
  const active = state(0);
  const current = PRINCIPLES[active.value] ?? PRINCIPLES[0];

  return (
    <section class="relative mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
      <div class="grid gap-12 border-t border-white/10 pt-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:pt-16">
        <div>
          <SectionSubheading index="08">Design principles</SectionSubheading>
          <h2 class="max-w-xl font-display text-4xl font-medium leading-[1.02] tracking-[-0.04em] sm:text-5xl">
            Opinionated where it matters.
          </h2>
          <p class="mt-5 max-w-md font-mono text-[11px] font-light leading-6 text-[var(--color-muted)] sm:text-[12px]">
            The decisions are documented, testable and visible in the source.
            Pick one to read the reasoning.
          </p>

          <div class="mt-10 flex flex-col">
            {PRINCIPLES.map((principle, index) => (
              <button
                key={principle.author}
                type="button"
                class={`group grid grid-cols-[34px_1fr_24px] items-center gap-3 border-b border-white/10 py-4 text-left transition-colors ${
                  active.value === index ? 'text-white' : 'text-white/45 hover:text-white/80'
                }`}
                onClick={() => {
                  active.value = index;
                }}
                aria-pressed={active.value === index}
              >
                <span
                  class={`font-mono text-[10px] tracking-[0.16em] ${
                    active.value === index
                      ? 'text-[var(--primary-color)]'
                      : 'text-white/25'
                  }`}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span class="font-mono text-[11px] uppercase tracking-[0.12em]">
                  {principle.author}
                </span>
                <span
                  class={`grid h-5 w-5 place-items-center border text-[9px] ${
                    active.value === index
                      ? 'border-[var(--primary-color)] bg-[var(--primary-color)] text-[var(--color-ink)]'
                      : 'border-white/15 text-transparent'
                  }`}
                >
                  +
                </span>
              </button>
            ))}
          </div>
        </div>

        <div class="relative flex min-h-[420px] flex-col border border-white/12 bg-[var(--color-surface)] p-7 sm:p-10 lg:min-h-[500px] lg:p-12">
          <div class="flex items-center justify-between border-b border-white/10 pb-4">
            <span class="eyebrow">Excerpt / source</span>
            <span class="font-mono text-[10px] text-white/30">
              {String(active.value + 1).padStart(2, '0')} / {String(PRINCIPLES.length).padStart(2, '0')}
            </span>
          </div>

          <blockquote class="mt-10 max-w-2xl font-serif text-[1.9rem] leading-[1.16] text-white sm:text-[2.35rem] lg:mt-16">
            &ldquo;{current.text}&rdquo;
          </blockquote>

          <div class="mt-auto flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-6">
            <div>
              <span class="block font-mono text-xs uppercase tracking-[0.14em] text-white/80">
                {current.author}
              </span>
              <span class="mt-1 block font-mono text-[10px] text-white/35">
                {current.title}
              </span>
            </div>
            <div class="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous principle"
                class="grid h-9 w-9 place-items-center border border-white/12 font-mono text-xs text-white/50 transition-colors hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                onClick={() => {
                  active.value =
                    (active.value - 1 + PRINCIPLES.length) % PRINCIPLES.length;
                }}
              >
                &lt;-
              </button>
              <button
                type="button"
                aria-label="Next principle"
                class="grid h-9 w-9 place-items-center border border-white/12 font-mono text-xs text-white/50 transition-colors hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                onClick={() => {
                  active.value = (active.value + 1) % PRINCIPLES.length;
                }}
              >
                -&gt;
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
