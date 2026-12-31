import { state, useHead } from 'jango-web';
import { Header } from '../components/domain/header';
import { Footer } from '../components/domain/footer';
import { SectionSubheading } from '../components/domain/section-subheading';
import { StaticCodeEditor } from '../components/domain/static-code-editor';
import { BlurIn, ScrollReveal } from '../components/animations/reveal';
import { CountUp } from '../components/animations/count-up';
import { PrimaryButton, SecondaryButton } from '../components/buttons/buttons';
import { SmartLink } from '../components/smart-link';
import { HOME_MENU_ITEMS } from '../lib/nav';

export const metadata = {
  title: 'Jango: The only web development framework you need',
  description:
    'Jango is a full-stack JavaScript web framework: JSX components, fine-grained reactivity, file-based routing, SSR, hydration, API routes and a production build system — in one self-contained runtime.',
};

const FEATURES = [
  {
    title: 'JSX components',
    description:
      'Props, children, context, keyed lists and error boundaries, compiled to Jango\u2019s own JSX runtime.',
  },
  {
    title: 'Fine-grained reactivity',
    description:
      'state, effect, memo and batch patch only the DOM nodes that changed — no whole-tree diffing.',
  },
  {
    title: 'File-based routing',
    description:
      'Static, dynamic and catch-all routes, nested layouts, route groups, loading and error boundaries.',
  },
  {
    title: 'SSR & hydration',
    description:
      'Deterministic renderToString, streaming shells and hydration onto the served HTML.',
  },
  {
    title: 'Server actions & forms',
    description:
      '\u201Cuse server\u201D modules with CSRF protection and progressive-enhancement forms.',
  },
  {
    title: 'TypeScript first',
    description:
      'Types published with every release; the templates type-check against them in CI.',
  },
];

const INSTALL_COMMAND = 'npx create-jango-app@latest my-app';

export default function Home() {
  useHead({
    meta: [
      { property: 'og:title', content: 'Jango: The only web development framework you need' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  });

  const copied = state(false);

  const copyInstall = () => {
    navigator.clipboard?.writeText(INSTALL_COMMAND).then(() => {
      copied.value = true;
      setTimeout(() => {
        copied.value = false;
      }, 2000);
    });
  };

  return (
    <>
      <Header
        menuItems={HOME_MENU_ITEMS}
        activeId="home"
        heading="The only web development framework you need"
        subheading="Jango: components, reactivity, routing, SSR and a production build system in one runtime, with no React and no Vite."
      />

      {/* Features */}
      <section class="mx-auto w-full max-w-[1280px] px-5 md:px-10 relative pt-24">
        <div class="absolute inset-0 section-grid pointer-events-none" />
        <div class="max-w-[1200px]">
          <SectionSubheading>Everything included</SectionSubheading>
          <ScrollReveal
            ElementTag="h2"
            className="font-medium md:text-5xl sm:text-3xl text-4xl mb-4 md:leading-14 sm:leading-10 leading-12"
            enableBlur
          >
            One runtime, the whole stack
          </ScrollReveal>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 rounded-[24px] overflow-hidden mt-12 max-w-[1200px]">
          {FEATURES.map((feature, index) => (
            <BlurIn
              key={feature.title}
              delay={0.08 * index}
              duration={0.7}
              distance={16}
              className="bg-bg"
            >
              <div class="p-8 h-full">
                <div class="font-mono text-xs text-[#dc1f3a] opacity-70 mb-6">
                  {String(index + 1).padStart(2, '0')}
                </div>
                <h3 class="text-lg font-semibold mb-3">{feature.title}</h3>
                <p class="opacity-70 text-sm font-mono leading-6 font-light">
                  {feature.description}
                </p>
              </div>
            </BlurIn>
          ))}
        </div>
      </section>

      {/* Code */}
      <section class="mx-auto w-full max-w-[1280px] px-5 md:px-10 relative pt-32 pb-8">
        <div class="grid grid-rows-[auto] lg:grid-cols-[52%_8%_40%] grid-cols-[100%_100%] md:gap-0 gap-16">
          <BlurIn distance={250} delay={0.1}>
            <StaticCodeEditor />
          </BlurIn>
          <span></span>
          <div class="lg:pt-16">
            <SectionSubheading>Syntax</SectionSubheading>
            <ScrollReveal
              ElementTag="h2"
              className="font-medium lg:text-5xl md:text-4xl sm:text-5xl text-[2.5rem] mb-6 lg:leading-14 sm:leading-12 leading-12"
              enableBlur
            >
              Familiar TSX, compiled by Jango
            </ScrollReveal>
            <BlurIn delay={0.2}>
              <p class="font-mono text-sm opacity-70 leading-6 font-light max-w-md">
                Components compile to Jango’s own runtime — the same
                primitives on the server and in the browser, with no other
                framework underneath.
              </p>
            </BlurIn>
            <BlurIn delay={0.3}>
              <SecondaryButton href="/docs/getting-started/quick-start" class="mt-10">
                Read the docs
              </SecondaryButton>
            </BlurIn>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section class="mx-auto w-full max-w-[1280px] px-5 md:px-10 relative pt-24 pb-8">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-[24px] border border-white/10 overflow-hidden max-w-[1200px]">
          <div class="bg-bg p-8 lg:p-10">
            <div class="text-4xl lg:text-5xl font-medium">
              <BlurIn>v0.4.0</BlurIn>
            </div>
            <div class="font-mono text-xs opacity-60 mt-3 uppercase tracking-widest">
              Latest release
            </div>
          </div>
          <div class="bg-bg p-8 lg:p-10">
            <div class="text-4xl lg:text-5xl font-medium">
              <CountUp to={1} duration={1.2} />
            </div>
            <div class="font-mono text-xs opacity-60 mt-3 uppercase tracking-widest">
              Runtime dependencies
            </div>
          </div>
          <div class="bg-bg p-8 lg:p-10">
            <div class="text-4xl lg:text-5xl font-medium">
              <CountUp to={93} duration={1.2} />%
            </div>
            <div class="font-mono text-xs opacity-60 mt-3 uppercase tracking-widest">
              TypeScript
            </div>
          </div>
          <div class="bg-bg p-8 lg:p-10">
            <div class="text-4xl lg:text-5xl font-medium">
              <CountUp to={422} duration={1.2} separator="," />
            </div>
            <div class="font-mono text-xs opacity-60 mt-3 uppercase tracking-widest">
              Test cases
            </div>
          </div>
        </div>
      </section>

      {/* Start */}
      <section class="mx-auto w-full max-w-[1280px] px-5 md:px-10 relative pt-24 pb-8">
        <div class="max-w-[1200px]">
          <SectionSubheading>Start a project</SectionSubheading>
          <ScrollReveal
            ElementTag="h2"
            className="font-medium md:text-5xl sm:text-3xl text-4xl mb-4 md:leading-14 sm:leading-10 leading-12"
            enableBlur
          >
            Four templates, one command
          </ScrollReveal>
          <BlurIn delay={0.15}>
            <p class="font-mono text-sm opacity-70 leading-6 font-light max-w-xl">
              minimal, dashboard, blog or forms — each installs, type-checks
              and runs with the published package.
            </p>
          </BlurIn>
          <BlurIn delay={0.25}>
            <div
              class="flex items-center gap-4 mt-10 px-6 py-5 rounded-[24px] bg-white/5 border border-white/10 max-w-2xl cursor-pointer group"
              onClick={copyInstall}
            >
              <code class="font-mono text-xs sm:text-sm text-white/90 truncate">
                {`$ ${INSTALL_COMMAND}`}
              </code>
              <span class="ml-auto font-mono text-xs uppercase tracking-widest opacity-50 group-hover:opacity-90 transition-opacity whitespace-nowrap">
                {copied.value ? 'Copied!' : 'Copy'}
              </span>
            </div>
          </BlurIn>
          <BlurIn delay={0.35}>
            <div class="mt-10 flex items-center gap-6 flex-wrap">
              <PrimaryButton href="/templates">Browse templates</PrimaryButton>
              <SmartLink
                href="/docs/getting-started/introduction"
                class="font-semibold hover:underline underline-offset-4"
              >
                or read the introduction
              </SmartLink>
            </div>
          </BlurIn>
        </div>
      </section>

      <Footer className="mt-24" />
    </>
  );
}
