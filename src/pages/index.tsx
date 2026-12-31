import { onMount, state, useHead } from 'jango-web';
import { Header } from '../components/domain/header';
import { Footer } from '../components/domain/footer';
import { SectionSubheading } from '../components/domain/section-subheading';
import { FeatureCards } from '../components/domain/feature-cards';
import { ScrollReveal } from '../components/animations/reveal';
import { BlurIn } from '../components/animations/reveal';
import {
  BrandsSection,
  ProductsSection,
  EnterpriseSection,
  SyntaxSection,
  TemplatesSection,
  StatsSection,
  TestimonialsSection,
} from '../components/sections/sections';

import { HOME_MENU_ITEMS } from '../lib/nav';

const HOME_STATS = {
  githubStars: 0,
  latestRelease: 'v0.4.0',
  latestReleaseDate: '12/30/2026',
  monthlyDownloads: 'new',
};

export const metadata = {
  title: 'Jango: The only web development framework you need',
  description:
    'Jango is a full-stack JavaScript web framework: JSX components, fine-grained reactivity, file-based routing, SSR, hydration, API routes and a production build system — in one self-contained runtime.',
};

export default function Home() {
  useHead({
    meta: [
      { property: 'og:title', content: 'Jango: The only web development framework you need' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  });

  const headerStats = state(HOME_STATS);
  const statsSection = state<{ testsCount: number; typescriptShare: number; runtimeDeps: number } | null>({
    testsCount: 422,
    typescriptShare: 93,
    runtimeDeps: 1,
  });

  onMount(() => {
    // Live repo numbers, best effort; the page renders with bundled values
    // either way.
    fetch('/api/stats')
      .then((r) => r.json())
      .then((data) => {
        headerStats.value = {
          githubStars: data.githubStars ?? 0,
          latestRelease: data.latestRelease ?? HOME_STATS.latestRelease,
          latestReleaseDate: data.latestReleaseDate ?? HOME_STATS.latestReleaseDate,
          monthlyDownloads: data.monthlyDownloads ?? HOME_STATS.monthlyDownloads,
        };
        if (data.testsCount) {
          statsSection.value = {
            testsCount: data.testsCount,
            typescriptShare: data.typescriptShare ?? 93,
            runtimeDeps: data.runtimeDeps ?? 1,
          };
        }
      })
      .catch(() => undefined);
  });

  return (
    <>
      <Header
        stats={headerStats.value}
        menuItems={HOME_MENU_ITEMS}
        activeId="home"
        heading="One runtime. The whole stack"
        subheading="A self-contained JavaScript framework for people who want to read the whole system: TSX, fine-grained reactivity, file routes, SSR, actions and builds in one runtime."
      />
      <div class="mt-12 flex justify-center md:mt-16">
        <BrandsSection />
      </div>
      <section class="mx-auto mt-20 w-full max-w-[1440px] px-5 sm:mt-24 sm:px-8 lg:px-10">
        <div class="grid gap-10 border-t border-white/10 pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <SectionSubheading index="01">What is Jango</SectionSubheading>
            <ScrollReveal
              ElementTag="h2"
              className="max-w-3xl font-display text-4xl font-medium leading-[0.98] tracking-[-0.05em] sm:text-5xl lg:text-6xl"
              enableBlur
            >
              A framework you can read end to end.
            </ScrollReveal>
          </div>
          <div class="lg:border-l lg:border-white/10 lg:pl-10">
            <BlurIn className="font-mono text-[11px] font-light leading-6 text-[var(--color-muted)] sm:text-[12px]">
              <p>
                Built on TypeScript and Node.js, Jango ships its own JSX
                runtime, dependency-tracked reactivity, file-based routing,
                SSR with hydration and a production build system. Start with
                one page and grow into layouts, loaders and server actions.
              </p>
            </BlurIn>
            <div class="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
              <span>compiler<br />esbuild</span>
              <span>renderer<br />stream</span>
              <span>runtime<br />one pkg</span>
            </div>
          </div>
        </div>
      </section>
      <div class="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-10 lg:pt-24 lg:pb-32 pt-20 pb-14">
        <FeatureCards
          className="custom-bounceCards"
          cards={[
            {
              icon: '/features-icons/jsx.svg',
              title: 'JSX Components',
              description:
                'Components with props, children, context, keyed lists and error boundaries — compiled to Jango\u2019s own JSX runtime.',
            },
            {
              icon: '/features-icons/reactivity.svg',
              title: 'Fine-grained Reactivity',
              description:
                'state, effect, memo and batch update only the DOM nodes that changed — no whole-tree diffing.',
            },
            {
              icon: '/features-icons/routing.svg',
              title: 'File-based Routing',
              description:
                'Static, dynamic and catch-all routes, nested layouts, route groups, loading and error boundaries.',
            },
            {
              icon: '/features-icons/ssr.svg',
              title: 'SSR & Hydration',
              description:
                'Deterministic renderToString, streaming shells and hydration onto the served HTML.',
            },
            {
              icon: '/features-icons/actions.svg',
              title: 'Server Actions',
              description:
                '\u201Cuse server\u201D modules with CSRF protection, plus progressive-enhancement forms.',
            },
            {
              icon: '/features-icons/api-routes.svg',
              title: 'API Routes',
              description:
                'Standard Request/Response handlers under src/pages/api with middleware and sessions.',
            },
            {
              icon: '/features-icons/typescript.svg',
              title: 'TypeScript First',
              description:
                '93% TypeScript, types published with every release, type-checked templates out of the box.',
            },
          ]}
        />
      </div>
      <ProductsSection />
      <EnterpriseSection className="lg:pt-30 pt-0" />
      <SyntaxSection className="mt-30 pt-2 pb-30" />
      <TemplatesSection className="sm:pt-30 pt-0" />
      <div class="sm:p-10 sm:mt-50 mt-20 p-4">
        <StatsSection stats={statsSection.value} />
      </div>
      <TestimonialsSection />
      <Footer className="mt-20" />
    </>
  );
}
