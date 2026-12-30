import { state } from 'jango-web';
import { BlurIn, ScaleOnScroll, ScrollReveal } from '../animations/reveal';
import { CountUp } from '../animations/count-up';
import { Orb } from '../backgrounds/decor';
import { PrimaryButton, SecondaryButton } from '../buttons/buttons';
import { useMountEffect } from '../../lib/mount';
import { SectionSubheading } from '../domain/section-subheading';
import { FeatureCards } from '../domain/feature-cards';
import { StaticCodeEditor } from '../domain/static-code-editor';
import { ServiceCard, StackedCards } from '../domain/stacked-cards';
import { LettersReveal, TemplateFan } from '../domain/template-fan';
import { LogoLoop, AnimatedArrow } from '../misc/logo-loop';
import { SmartLink } from '../smart-link';
import Aurora from '../backgrounds/aurora';
import NoiseOverlay from '../backgrounds/noise-overlay';

/* ------------------------------------------------------------------ */
/* Brands                                                              */
/* ------------------------------------------------------------------ */

const TECH_LOGOS = [
  {
    label: 'Node.js',
    href: 'https://nodejs.org',
    path: 'M11.998 24c-.321 0-.635-.084-.914-.247L8.146 22.18c-.435-.243-.223-.33-.08-.38.58-.2.699-.245 1.321-.596.065-.036.15-.023.217.017l1.733.976c.082.046.197.046.272 0l6.762-3.83c.082-.046.133-.138.133-.23V7.913c0-.095-.051-.185-.135-.232l-6.758-3.827c-.081-.047-.188-.047-.27 0L5.176 7.683c-.084.046-.136.139-.136.231v7.657c0 .093.052.183.136.229l1.85 1.047c1.004.496 1.617-.087 1.617-.665V8.542c0-.096.078-.173.174-.173h.868c.095 0 .173.077.173.173v7.639c0 1.303-.72 2.05-1.971 2.05-.385 0-.688 0-1.535-.41l-1.771-.995a1.8 1.8 0 0 1-.914-1.575V7.915c0-.649.357-1.254.914-1.573l6.763-3.834a1.86 1.86 0 0 1 1.83 0l6.761 3.834a1.8 1.8 0 0 1 .915 1.573v7.657c0 .647-.354 1.252-.915 1.574l-6.761 3.829a1.85 1.85 0 0 1-.916.245z',
  },
  {
    label: 'TypeScript',
    href: 'https://www.typescriptlang.org',
    path: 'M1.125 9.1v5.406h1.406V9.1zm7.813 0v5.406h1.406V9.1zm-3.906 0v5.406h1.406V9.1zM0 9.1v5.406h1.125V9.1zm11.719 0v5.406h1.406V9.1zm3.906 0v5.406h1.406V9.1zM15.531 9.1v5.406h1.406V9.1zM23.156 12.75v1.75h1.406v-1.75zM23.156 10.906v1.406h1.406v-1.406zM23.156 9.062v1.406h1.406V9.063zM21.375 9.1v3.5h1.406V9.1zM19.594 9.1v1.75h1.406V9.1zm-3.719 0v1.75h1.406V9.1zm1.875 0v1.75h1.406V9.1zM17.75 12.75v1.406h1.406V12.75zM21.281 12.75v1.406h1.406V12.75zM3.031 9.062v1.406h1.406V9.063zM1.125 7.219v1.406h1.406V7.219zm3.844 0v1.406h1.406V7.219zM11.688 7.2v1.425h1.406V7.2zM15.5 7.2v1.425h1.406V7.2zM0 5.4v1.406h1.125V5.4zm3.875 0v1.406h1.406V5.4zm3.875 0v1.406h1.406V5.4zm3.875 0v1.406h1.406V5.4zm3.875 0v1.406h1.406V5.4zm3.875 0v1.406h1.406V5.4zM4.969 3.6v1.425h1.406V3.6zm3.844 0v1.425h1.406V3.6zm3.844 0v1.425h1.406V3.6zm3.844 0v1.425h1.406V3.6z',
  },
  {
    label: 'esbuild',
    href: 'https://esbuild.github.io',
    path: 'M12 1.5 2.5 12 12 22.5l9.5-10.5L12 1.5zm0 4L7 12l5 6.5 5-6.5-5-6.5z',
  },
  {
    label: 'Vitest',
    href: 'https://vitest.dev',
    path: 'M12 2 2 12.5l10 9.5 10-9.5L12 2zm0 4.5 6 6.5-6 6.5-6-6.5 6-6.5z',
  },
  {
    label: 'npm',
    href: 'https://www.npmjs.com',
    path: 'M0 7.322l2.638-.68v9.614l3.742-.982V5.644l2.598.68V2.52L0 4.912v2.41zM11.67 13.67l2.595.68V6.42l-2.596.68v6.57zm0-9.374l2.596-.68V.552L11.67 1.23v3.066zM15.837 17.044l2.597.68V4.13l-2.597.68v12.234zM19.273 4.637v12.253L24 18.113V8.766l-2.257-.591v-3.26l-2.47.722z',
  },
  {
    label: 'GitHub',
    href: 'https://github.com',
    path: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  {
    label: 'pnpm',
    href: 'https://pnpm.io',
    path: 'M12 2 2 12h4v10h6V12h4L12 2zm10 10-2-2v10h2V12z',
  },
  {
    label: 'MIT License',
    href: 'https://opensource.org/license/mit',
    path: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm-4 6h2v7H8V9zm6 0h2v7h-2V9z',
  },
  {
    label: 'WebGL',
    href: 'https://www.khronos.org/webgl',
    path: 'M2 4v16h20V4H2zm2 2h16v12H4V6zm5 2 6 4-6 4V8z',
  },
  {
    label: 'Biome',
    href: 'https://biomejs.dev',
    path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12z',
  },
];

export function BrandsSection() {
  const hoveredIndex = state<number | null>(null);

  return (
    <div class="container relative lg:text-center">
      <div class="sm:p-0 px-5">
        <SectionSubheading>Powered by the open ecosystem</SectionSubheading>
      </div>
      <div class="md:hidden">
        <LogoLoop logos={TECH_LOGOS} speed={40} />
      </div>
      <div class="hidden md:grid lg:grid-cols-5 md:grid-cols-4 pt-20 xl:gap-x-40 md:gap-x-25 xl:gap-y-25 md:gap-y-20 p-5 place-items-center">
        {TECH_LOGOS.map((logo, index) => (
          <BlurIn key={logo.label} delay={0.1 + index * 0.1} duration={0.8}>
            <a
              href={logo.href}
              target="_blank"
              class="flex justify-center transition-all"
              onMouseEnter={() => (hoveredIndex.value = index)}
              onMouseLeave={() => (hoveredIndex.value = null)}
              style={{
                filter:
                  hoveredIndex.value === null
                    ? 'none'
                    : hoveredIndex.value === index
                      ? 'none'
                      : 'blur(4px) opacity(0.45)',
                transition: 'filter 0.3s ease-in-out',
              }}
              rel="noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                role="img"
                aria-label={logo.label}
                class="lg:h-[80px] h-[52px] w-auto fill-current text-white"
              >
                <path d={logo.path} />
              </svg>
            </a>
          </BlurIn>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

/**
 * Jango's own tooling, in place of the NestJS commercial products:
 * the framework runtime, the jango CLI and create-jango-app.
 */
export function ProductsSection() {
  return (
    <>
      <LettersReveal subComponent={
        <div class="relative centered text-center flex items-center flex-col">
          <h4 class="text-sm font-mono opacity-80 max-w-2xl leading-8 font-light p-10">
            Jango ships its own compiler, renderer, router and dev server —
            assembled into one runtime with a single esbuild dependency.
            Explore the tools that power every Jango app.
          </h4>
        </div>
      }>
        No React. No Vite. No problem.
      </LettersReveal>
      <div class="absolute inset-0 top-0 left-0 right-0 bottom-0 pointer-events-none" />
      <StackedCards
        cards={[
          <ServiceCard
            title="Jango runtime"
            description="JSX components, fine-grained reactivity, SSR and hydration in one dependency-free runtime."
            href="/docs/getting-started/introduction"
            colors={['#4e242a', '#44161e', '#3a1016']}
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
            title="jango CLI"
            description="Dev server, production builds, route inspection and upgrade tooling — one binary."
            href="/docs/api/cli"
            colors={['#424242', '#868686', '#707070']}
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
            title="create-jango-app"
            description="Scaffold a project from the official templates: minimal, dashboard, blog or forms."
            href="/templates"
            colors={['#111111', '#202020', '#111']}
            screenshot={<TerminalShot title="create-jango-app" lines={[
              '$ npm create jango-app@latest my-app',
              '✔ template › minimal',
              '✔ installed 1 dependency',
              '$ cd my-app && npm run dev',
              'jango dev ready on http://localhost:3000',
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
 * Small SVG terminal used as the product screenshot. Rendered inline as
 * Jango VNodes (no images required).
 */
export function TerminalShot({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div
      class="rounded-tl-[12px] rounded-tr-[12px] overflow-hidden border border-white/10 bg-[#0d0d0d]"
      style={{ aspectRatio: '16 / 9' }}
    >
      <div class="flex items-center gap-2 px-4 py-2.5 bg-[#161616] border-b border-white/10">
        <span class="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
        <span class="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
        <span class="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        <span class="ml-3 font-mono text-[10px] text-white/50">{title}</span>
      </div>
      <div class="p-4 font-mono text-[10px] sm:text-[11px] leading-5 text-left">
        {lines.map((line, i) => (
          <div
            key={i}
            class={
              line.startsWith('$')
                ? 'text-white/90'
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
    <div class={`relative z-10 bg-bg ${className}`}>
      <div class="flex justify-center">
        <div class="container relative md:px-0 px-5">
          <div class="grid md:grid-cols-[60%_10%_30%] sm:grid-cols-[60%_5%_35%] grid-rows-[auto] gap-0">
            <div>
              <SectionSubheading>Open source, production ready</SectionSubheading>
              <ScrollReveal
                ElementTag="h2"
                class="font-medium md:text-5xl sm:text-3xl text-4xl mb-4 md:leading-14 sm:leading-10 leading-12"
                enableBlur
              >
                A framework you can hold entirely in your head
              </ScrollReveal>
            </div>
            <span></span>
            <ScrollReveal
              class="font-mono text-sm opacity-90 leading-6 font-light sm:pt-10 pt-4"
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
          <div class="card-responsive grid lg:grid-cols-3 grid-cols-2 gap-0 mt-20">
            {ENTERPRISE_CARDS.map((card, index) => (
              <BlurIn
                key={index}
                delay={0.1 + index * 0.1}
                duration={0.8}
                distance={10}
                className="enterprise-card"
              >
                <div class="flex flex-col relative text-white flex-start h-full sm:justify-center sm:flex-start relative lg:aspect-[4/3] min-h-[200px] w-full max-w-full md:px-16 md:py-8 px-8 py-12">
                  <div class="mb-8 text-white/70">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <path
                        d="M10.6694 8.00016V12.0002H6.66938V8.00016H10.6694ZM4.00271 5.3335V14.6668H13.3361V5.3335H4.00271ZM17.3361 5.3335H28.0027V8.00016H17.3361V5.3335ZM17.3361 14.6668H28.0027V17.3335H17.3361V14.6668ZM17.3361 24.0002H28.0027V26.6668H17.3361V24.0002ZM14.2789 21.6096L12.3932 19.724L8.00271 24.1146L5.61218 21.724L3.72656 23.6096L8.00271 27.8858L14.2789 21.6096Z"
                        fill="white"
                      />
                    </svg>
                  </div>
                  <h3 class="text-left font-medium xl:text-lg text-md m-0 mb-1">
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
        <div class="grid grid-rows-[auto] md:grid-cols-[40%_10%_50%] grid-cols-[100%_100%] md:gap-0 gap-16">
          <div>
            <SectionSubheading>Syntax</SectionSubheading>
            <ScrollReveal
              ElementTag="h2"
              class="font-medium lg:text-5xl md:text-4xl sm:text-5xl text-[2.75rem] mb-8 lg:leading-14 sm:leading-12 leading-12"
              enableBlur
            >
              Build your app with the most elegant and intuitive syntax.
            </ScrollReveal>
            <BlurIn>
              <SecondaryButton href="/docs/getting-started/quick-start" class="mt-10">
                Official documentation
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
    <div class={`flex justify-center overflow-hidden pt-35 ${className}`}>
      <div class="container relative centered justify-center items-center flex flex-col">
        <TemplateFan />
        <SectionSubheading>Templates</SectionSubheading>
        <ScrollReveal
          ElementTag="h2"
          class="font-medium xl:text-9xl lg:text-8xl sm:text-7xl text-[2.75rem] text-center leading-[1.1] md:px-0 px-4"
          enableBlur
        >
          Start from a template
        </ScrollReveal>
        <ScrollReveal
          class="font-mono text-sm opacity-70 leading-6 font-light pt-10 max-w-xl text-center md:px-0 px-4"
          ElementTag="p"
          enableBlur
        >
          Four official templates — minimal, dashboard, blog and forms —
          scaffold a project that type-checks, builds and hydrates out of the
          box.
        </ScrollReveal>
        <BlurIn class="mt-20 flex sm:space-x-5 justify-center sm:flex-row flex-col items-center space-y-4 sm:space-y-0" duration={0.5}>
          <PrimaryButton href="/templates">Browse templates</PrimaryButton>
          <SmartLink href="/docs/getting-started/quick-start">
            <span class="btn bg-white/10 border border-white/20 rounded-[20px] text-white font-bold pt-5 pb-5 pl-5 pr-5 inline-flex items-center hover:scale-[0.98] transition-transform duration-100 active:scale-[0.95] sm:text-base text-[0.95rem]">
              <svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
              <span>Read the quick start</span>
            </span>
          </SmartLink>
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
    <div
      class={`flex justify-center relative lg:py-30 md:py-20 sm:py-16 py-12 sm:px-8 px-12 rounded-[32px] ${className}`}
    >
      <ScaleOnScroll class="absolute inset-0 z-0 top-0 bottom-0 left-0 right-0 pointer-events-none">
        <div class="bg-gradient-to-r from-[#050303] via-[#780f20] to-[#050303] absolute inset-0 z-0 top-0 bottom-0 left-0 right-0 sm:rounded-[32px] rounded-[16px] overflow-hidden">
          <Aurora />
          <NoiseOverlay />
        </div>
      </ScaleOnScroll>
      <div class="container relative z-10">
        <div class="grid lg:grid-cols-[60%_30%] grid-rows-[auto] md:gap-0 gap-8">
          <div class="centered text-left lg:pt-30 lg:pb-40 sm:pt-8 sm:pb-12 pb-4 pt-4 flex flex-col">
            <BlurIn delay={0.1}>
              <h3 class="md:text-7xl sm:text-6xl text-5xl leading-[1.1] font-medium sm:max-w-4xl max-w-full">
                Small core. <br />
                Serious engineering.
              </h3>
            </BlurIn>
          </div>
          <div class="relative flex flex-col">
            <BlurIn delay={0.2}>
              <div class="flex flex-col">
                <span class="xl:text-[160px] sm:text-[100px] text-[60px] font-medium leading-[1.2]">
                  <CountUp
                    to={stats ? stats.typescriptShare : 0}
                    from={0}
                    duration={1}
                    separator=","
                  />
                  %
                </span>
                <span class="font-mono text-xs font-light">TypeScript</span>
              </div>
            </BlurIn>
            <div class="flex flex-row mt-20">
              <BlurIn delay={0.1}>
                <div class="flex flex-col text-left flex-grow-1">
                  <span class="text-5xl font-medium">
                    <CountUp
                      to={stats ? stats.testsCount : 0}
                      from={0}
                      duration={1}
                      separator=","
                    />
                  </span>
                  <span class="font-mono text-xs leading-6 font-light mt-2">
                    Test cases
                  </span>
                </div>
              </BlurIn>
              <BlurIn delay={0.2}>
                <div class="flex flex-col ml-20 text-left flex-grow-1">
                  <span class="text-5xl font-medium">
                    <CountUp
                      to={stats ? stats.runtimeDeps : 0}
                      from={0}
                      duration={1}
                      separator=","
                    />
                  </span>
                  <span class="font-mono text-xs leading-6 font-light mt-2">
                    Runtime dependencies
                  </span>
                </div>
              </BlurIn>
            </div>
          </div>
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

  useMountEffect(() => {
    const interval = setInterval(() => {
      active.value = (active.value + 1) % PRINCIPLES.length;
    }, 9000);
    return () => clearInterval(interval);
  });

  return (
    <div class="w-full relative flex items-center justify-center text-left sm:my-80 my-40 sm:pb-0 pb-6 mx-0">
      <div class="absolute top-0 left-0 right-0 bottom-0 z-0">
        <div class="absolute top-[-30%] right-0 bottom-0 z-0 w-[1000px] h-[1000px]">
          <Orb class="w-full h-full" />
          <div
            class="absolute left-0 right-0 bottom-0 h-full pointer-events-none z-10"
            style={{
              background:
                'linear-gradient(to top right, #050303 40%, transparent 55%, transparent)',
            }}
          />
        </div>
      </div>
      <div class="container md:px-0 sm:px-8 px-5">
        <SectionSubheading>Design principles</SectionSubheading>
        <BlurIn duration={0.8} delay={0.15} distance={20}>
          <h3 class="font-medium md:text-8xl sm:text-7xl text-[3rem] text-left leading-[1.1] max-w-5xl">
            Opinionated where it matters
          </h3>
        </BlurIn>
        <div class="flex flex-col mb-10 md:mt-40 mt-[7.5rem] relative w-full">
          <BlurIn duration={0.8} delay={0.3} distance={20}>
            <span class="text-[130px] leading-[20px] block ml-[-5px]">“</span>
          </BlurIn>
          <div class="relative md:h-[250px] sm:h-[300px] h-[420px]">
            {PRINCIPLES.map((p, idx) => (
              <div
                class="absolute top-0 left-0 right-0 transition duration-1000"
                key={idx}
                style={{
                  opacity: idx === active.value ? 1 : 0,
                  transform:
                    idx === active.value
                      ? 'translate(0, 0)'
                      : 'translate(20px, 0)',
                  filter: idx === active.value ? 'blur(0px)' : 'blur(4px)',
                  zIndex: idx === active.value ? 10 : 0,
                }}
              >
                <p class="md:text-xl text-[1.1rem] leading-8 text-left max-w-5xl lg:min-h-[205px] md:min-h-[255px] min-h-[280px]">
                  {p.text}
                </p>
                <div class="flex items-center gap-4 sm:mt-4 mt-16 justify-between max-w-5xl md:flex-row flex-col">
                  <div>
                    <div class="relative rounded-[60px] bg-gradient-to-br from-[#959595] to-[#1d1b1b]">
                      <div class="absolute top-[1px] left-[1px] right-[1px] bottom-[1px] bg-[var(--color-bg)] rounded-[60px]" />
                      <div class="relative z-10 py-5 pr-16 pl-28">
                        <div class="absolute p-6 sm:w-[88px] top-0 bottom-0 left-0 aspect-square rounded-full border border-solid border-[rgba(255,255,255,0.2)] flex items-center justify-center">
                          <span class="font-mono text-lg text-white/80">“</span>
                        </div>
                        <div class="flex flex-col text-left sm:pl-0 pl-6">
                          <span class="text-lg leading-[1.6]">{p.author}</span>
                          <span class="text-sm text-[rgba(255,255,255,0.5)] font-mono font-light">
                            {p.title}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="text-sm text-[rgba(255,255,255,0.75)] font-mono font-light tracking-[0.5em] flex items-center gap-2 flex-row relative z-[15] md:mt-0 mt-4">
                    <span
                      class="p-4 opacity-50 hover:opacity-100 transition-opacity cursor-pointer mr-2"
                      onClick={() => {
                        active.value =
                          (active.value - 1 + PRINCIPLES.length) % PRINCIPLES.length;
                      }}
                    >
                      <AnimatedArrow width={40} reverse />
                    </span>
                    <span>
                      {`${active.value + 1} / ${PRINCIPLES.length}`}
                    </span>
                    <span
                      class="p-4 opacity-50 hover:opacity-100 transition-opacity cursor-pointer"
                      onClick={() => {
                        active.value = (active.value + 1) % PRINCIPLES.length;
                      }}
                    >
                      <AnimatedArrow width={40} />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
