import { state } from 'jango-web';
import { BlurIn, WordByWord } from '../animations/reveal';
import { CountUp } from '../animations/count-up';
import { PrimaryButton, TransparentButton } from '../buttons/buttons';
import { SmartLink } from '../smart-link';
import { MobileMenu, GITHUB_PATH, NPM_PATH } from './mobile-menu';

export type MenuItem = {
  id: string;
  label: string;
  href: string;
};

export type HeaderStats = {
  githubStars: number;
  latestRelease: string;
  latestReleaseDate: string;
  monthlyDownloads: string;
};

export type HeaderProps = {
  stats?: HeaderStats | null;
  heading?: string;
  subheading?: string;
  breadcrumb?: string;
  shrink?: boolean;
  menuItems: MenuItem[];
  activeId?: string;
  onSearchTrigger?: () => void;
  background?: boolean;
  variant?: 'full' | 'menu';
};

function NavIcon({ href, label, path }: { href: string; label: string; path: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      class="grid h-9 w-9 place-items-center border border-white/12 text-white/60 transition-colors hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
    >
      <svg role="img" viewBox="0 0 24 24" class="h-4 w-4 fill-current">
        <path d={path} />
      </svg>
    </a>
  );
}

export function Header({
  stats,
  menuItems,
  activeId,
  heading = 'One runtime. The whole stack',
  subheading = 'Jango is a self-contained JavaScript web framework: components, reactivity, routing, SSR, actions and a production build system in one runtime.',
  variant = 'full',
}: HeaderProps) {
  const mobileMenuOpen = state(false);

  const navbar = (
    <div class="relative z-30 border-b border-white/10 bg-[var(--color-bg)]/90 backdrop-blur-md">
      <div class="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        <a href="/" aria-label="Jango home" class="group flex items-end gap-2.5">
          <img src="/logo.svg" alt="" class="h-8 w-auto transition-transform duration-300 group-hover:-rotate-6" />
          <span class="font-display text-[22px] font-semibold leading-none tracking-[-0.04em]">
            jango
          </span>
          <span class="eyebrow mb-0.5 hidden sm:block">runtime</span>
        </a>

        <nav class="hidden items-center gap-1 lg:flex">
          {menuItems.map((item) => (
            <SmartLink
              key={item.id}
              href={item.href}
              class={`px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                activeId === item.id
                  ? 'text-[var(--primary-color)]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {item.label}
            </SmartLink>
          ))}
        </nav>

        <div class="hidden items-center gap-2 lg:flex">
          <NavIcon href="https://github.com/fumaly/jango" label="GitHub repository" path={GITHUB_PATH} />
          <NavIcon href="https://www.npmjs.com/package/jango-web" label="jango-web on npm" path={NPM_PATH} />
        </div>

        <div class="flex items-center lg:hidden">
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={mobileMenuOpen.value ? 'true' : 'false'}
            class={`mobile-menu-icon relative h-5 w-6 cursor-pointer border-0 bg-transparent p-0 ${mobileMenuOpen.value ? 'open' : ''}`}
            onClick={() => {
              mobileMenuOpen.value = !mobileMenuOpen.value;
            }}
          >
            <div class="mobile-menu-icon-line">
              <div class="mobile-menu-icon-line-before" />
              <div class="mobile-menu-icon-line-after" />
            </div>
          </button>
        </div>
      </div>
    </div>
  );

  if (variant === 'menu') {
    return (
      <header>
        {navbar}
        <MobileMenu
          open={mobileMenuOpen.value}
          close={() => {
            mobileMenuOpen.value = false;
          }}
          items={menuItems}
        />
      </header>
    );
  }

  return (
    <header>
      {navbar}
      <div class="relative overflow-hidden border-b border-white/10">
        <div class="blueprint-grid pointer-events-none absolute inset-0" />
        <div class="hero-glow pointer-events-none absolute inset-0" />
        <div class="pointer-events-none absolute left-1/2 top-0 h-full w-px bg-white/[0.05]" />
        <div class="pointer-events-none absolute left-5 top-0 hidden h-full w-px bg-white/[0.05] xl:block" />
        <div class="pointer-events-none absolute right-5 top-0 hidden h-full w-px bg-white/[0.05] xl:block" />

        <div class="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <div class="grid min-h-[650px] items-center gap-10 pt-14 pb-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:pt-16 lg:pb-14">
            <div class="relative z-10">
              <BlurIn delay={0.05} distance={8}>
                <div class="flex flex-wrap items-center gap-3">
                  <span class="inline-flex items-center gap-2 border border-[var(--line)] bg-[var(--primary-color)]/5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--primary-color)]">
                    <span class="h-1.5 w-1.5 bg-[var(--primary-color)]" />
                    Self-contained runtime
                  </span>
                  <span class="eyebrow">v0.4.0 / MIT</span>
                </div>
              </BlurIn>

              <h1 class="mt-8 max-w-[13ch] font-display text-[clamp(3.4rem,7.4vw,7.5rem)] font-medium leading-[0.87] tracking-[-0.06em]">
                <WordByWord>{heading}</WordByWord>
                <span class="ml-2 inline-block h-3 w-3 bg-[var(--primary-color)] align-baseline sm:h-4 sm:w-4" />
              </h1>

              <BlurIn delay={0.3}>
                <p class="mt-7 max-w-xl font-mono text-[12px] font-light leading-6 text-[var(--color-muted)] sm:text-[13px]">
                  {subheading}
                </p>
              </BlurIn>

              <div class="mt-9 flex flex-wrap items-center gap-3">
                <BlurIn delay={0.45} distance={8}>
                  <PrimaryButton href="/docs">Read the docs</PrimaryButton>
                </BlurIn>
                <BlurIn delay={0.55} distance={8}>
                  <TransparentButton href="https://github.com/fumaly/jango" target="_blank">
                    View source
                  </TransparentButton>
                </BlurIn>
              </div>

              <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                <span>No React</span>
                <span>No Vite</span>
                <span>One dependency</span>
              </div>
            </div>

            <BlurIn delay={0.25} distance={20} className="relative hidden md:block">
              <div class="corner-frame hero-instrument border border-white/12 bg-[var(--color-surface)]/80 p-5 backdrop-blur-sm sm:p-6">
                <div class="flex items-center justify-between border-b border-white/10 pb-4">
                  <span class="eyebrow text-white/60">Runtime / fig. 01</span>
                  <span class="font-mono text-[10px] text-[var(--primary-color)]">[ LIVE ]</span>
                </div>

                <div class="relative grid h-[340px] place-items-center overflow-hidden sm:h-[380px]">
                  <div class="absolute h-[280px] w-[280px] rounded-full border border-white/10 sm:h-[320px] sm:w-[320px]" />
                  <div class="absolute h-[190px] w-[190px] rounded-full border border-dashed border-[var(--line)] sm:h-[220px] sm:w-[220px]" />
                  <div class="absolute left-0 right-0 top-1/2 h-px bg-white/[0.07]" />
                  <div class="absolute top-0 bottom-0 left-1/2 w-px bg-white/[0.07]" />

                  <div class="relative z-10 grid h-32 w-32 place-items-center border border-[var(--primary-color)]/50 bg-[var(--color-bg)] sm:h-36 sm:w-36">
                    <img src="/logo.svg" alt="" class="h-12 w-12" />
                    <span class="absolute bottom-3 font-mono text-[8px] uppercase tracking-[0.2em] text-white/40">
                      jango core
                    </span>
                  </div>

                  <span class="absolute left-1/2 top-[18px] -translate-x-1/2 border border-white/10 bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/55">
                    TSX {'->'} DOM
                  </span>
                  <span class="absolute right-[4%] top-1/2 -translate-y-1/2 border border-white/10 bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/55">
                    SSR
                  </span>
                  <span class="absolute bottom-[18px] left-1/2 -translate-x-1/2 border border-white/10 bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/55">
                    hydrate
                  </span>
                  <span class="absolute left-[4%] top-1/2 -translate-y-1/2 border border-white/10 bg-[var(--color-bg)] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/55">
                    router
                  </span>
                </div>

                <div class="grid grid-cols-2 border-t border-white/10 pt-4 font-mono text-[10px] text-white/45">
                  <span>compiler / esbuild</span>
                  <span class="text-right text-white/70">node 22+</span>
                </div>
              </div>
              <div class="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
                <span>One process. Zero glue code.</span>
                <span>JNG-04</span>
              </div>
            </BlurIn>
          </div>

          {stats ? (
            <BlurIn delay={0.5} threshold={0.02}>
              <div class="grid grid-cols-3 border-t border-white/10">
                <div class="border-r border-white/10 py-5 pr-4 sm:py-6">
                  <span class="eyebrow block">
                    <span class="sm:hidden">Stars</span>
                    <span class="hidden sm:inline">GitHub stars</span>
                  </span>
                  <span class="mt-2 block font-mono text-sm text-white/85 sm:text-base">
                    <CountUp to={stats.githubStars} from={0} duration={2} separator="," />
                  </span>
                </div>
                <div class="border-r border-white/10 px-4 py-5 sm:px-6 sm:py-6">
                  <span class="eyebrow block">
                    <span class="sm:hidden">Release</span>
                    <span class="hidden sm:inline">Latest release</span>
                  </span>
                  <span class="mt-2 block font-mono text-sm text-white/85 sm:text-base">
                    <span class="sm:hidden">{stats.latestRelease}</span>
                    <span class="hidden sm:inline">
                      {`${stats.latestReleaseDate} / ${stats.latestRelease}`}
                    </span>
                  </span>
                </div>
                <div class="py-5 pl-4 sm:py-6 sm:pl-6">
                  <span class="eyebrow block">
                    <span class="sm:hidden">Downloads</span>
                    <span class="hidden sm:inline">Monthly downloads</span>
                  </span>
                  <span class="mt-2 block font-mono text-sm text-[var(--primary-color)] sm:text-base">
                    {stats.monthlyDownloads}
                  </span>
                </div>
              </div>
            </BlurIn>
          ) : null}
        </div>
      </div>

      <MobileMenu
        open={mobileMenuOpen.value}
        close={() => {
          mobileMenuOpen.value = false;
        }}
        items={menuItems}
      />
    </header>
  );
}
