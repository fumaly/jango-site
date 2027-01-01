import { state } from 'jango-web';
import { BlurIn, WordByWord } from '../animations/reveal';
import Aurora from '../backgrounds/aurora';
import NoiseOverlay from '../backgrounds/noise-overlay';
import { PrimaryButton, TransparentButton } from '../buttons/buttons';
import { ShineText, SpotlightCard } from '../effects/effects';
import { SmartLink } from '../smart-link';
import { SectionSubheading } from './section-subheading';
import { MobileMenu, GITHUB_PATH, NPM_PATH } from './mobile-menu';
import { DiscordIcon } from '../icons';
import { DISCORD_SUPPORT_URL } from '../../lib/nav';

export type MenuItem = {
  id: string;
  label: string;
  href: string;
};

export type HeaderProps = {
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

/**
 * Port of the marketing `Header`, with the navigation adjusted to the
 * nextjs.org information architecture (Docs / Templates / Examples +
 * search). Two variants: `full` renders the hero below the nav panel,
 * `menu` renders the nav panel alone for interior pages.
 */
export function Header({
  menuItems,
  activeId,
  shrink = true,
  heading = 'More than just a web framework',
  subheading = 'Jango — the only web development framework you need. Components, routing, SSR and a production build system in one runtime.',
  breadcrumb,
  background = true,
  variant = 'full',
}: HeaderProps) {
  const hoveringTarget = state<string | null>(null);
  const mobileMenuOpen = state(false);

  // The drawer overlays the page, so the page behind it must not scroll.
  // Jango runs `onUpdate` hooks before the new props land, which makes a hook
  // inside MobileMenu flip the lock one state behind; the owner of the state
  // therefore applies the lock when it changes it.
  const setMobileMenuOpen = (open: boolean) => {
    mobileMenuOpen.value = open;
    document.body.style.overflow = open ? 'hidden' : '';
    // Jango writes attributes on the first render only, so the trigger state is
    // mirrored here: the drawer lives inside an animation wrapper that is not
    // re-rendered when the state changes.
    const trigger = document.getElementById('mobile-menu-trigger');
    if (trigger) {
      trigger.setAttribute('aria-expanded', String(open));
      trigger
        .querySelector('.mobile-menu-icon')
        ?.classList.toggle('open', open);
    }
  };

  return (
    <header class={`${variant === 'menu' ? '' : 'sm:p-10 p-3'}`}>
      <div
        class={`flex justify-center overflow-hidden relative sm:rounded-[32px] rounded-[16px]
          ${variant === 'menu' ? 'pb-4 sm:pb-16' : 'pb-16'}
          ${
            variant === 'menu'
              ? ''
              : shrink
                ? 'xl:h-[91vh] min-h-[620px] sm:min-h-[780px] xl:max-h-[920px]'
                : 'xl:h-[85vh] min-h-[560px] sm:min-h-[680px] xl:max-h-[920px]'
          }`}
      >
        {background && variant !== 'menu' ? (
          <>
            <div class="absolute inset-0 bg-gradient-to-r from-[#050303] via-[#8a2222] to-[#050303]" />
            <Aurora />
            <NoiseOverlay />
          </>
        ) : null}

        <div class="mx-auto w-full max-w-[1280px] px-5 md:px-10 relative z-10 transition-opacity duration-500">
          <BlurIn delay={0.1}>
            <div class="sm:rounded-[32px] rounded-[16px] mt-4 sm:mt-7 lg:mt-10 xl:mt-16 relative overflow-hidden">
              <SpotlightCard>
                <div class="nav-panel flex items-center p-5 bg-black/60 sm:rounded-[32px] rounded-[16px] justify-between lg:justify-start">
                  {variant === 'menu' ? (
                    <div class="border border-white/10 absolute inset-0 sm:rounded-[32px] rounded-[16px] pointer-events-none" />
                  ) : null}
                  <div class="flex justify-start">
                    <a href="/" aria-label="Jango home">
                      <img src="/logo.svg" alt="Jango" class="h-9" />
                    </a>
                  </div>

                  <nav class="lg:flex hidden justify-center font-medium text-base flex-1">
                    {menuItems.map((item) => (
                      <div key={item.id} class="px-5 menu-item relative">
                        {activeId === item.id ? (
                          <div class="absolute left-1/2 -translate-x-1/2 bottom-[-7px] h-1 w-1 rounded-full bg-[#dc1f3a]" />
                        ) : null}
                        <SmartLink
                          href={item.href}
                          class={`text-white duration-300 hover:opacity-100 ${
                            hoveringTarget.value === null ||
                            hoveringTarget.value === item.id
                              ? ''
                              : 'opacity-50 blur-[1px]'
                          } ${activeId === item.id ? 'text-white font-semibold' : ''}`}
                          onMouseEnter={() => (hoveringTarget.value = item.id)}
                          onMouseLeave={() => (hoveringTarget.value = null)}
                        >
                          {hoveringTarget.value === item.id ? (
                            <ShineText className="inline">{item.label}</ShineText>
                          ) : (
                            item.label
                          )}
                        </SmartLink>
                      </div>
                    ))}
                  </nav>

                  <div class="lg:flex hidden justify-end space-x-5 items-center">
                    <a
                      href={DISCORD_SUPPORT_URL}
                      target="_blank"
                      class="icon hover:opacity-60 transition-opacity"
                      rel="noreferrer"
                      aria-label="Discord support server"
                    >
                      <DiscordIcon class="w-5 h-5 fill-current color-text" />
                    </a>
                    <a
                      href="https://github.com/fumaly/jango"
                      target="_blank"
                      class="icon m-l-30 hover:opacity-60 transition-opacity"
                      rel="noreferrer"
                      aria-label="GitHub repository"
                    >
                      <svg
                        role="img"
                        viewBox="0 0 24 24"
                        class="w-5 h-5 fill-current color-text"
                      >
                        <path d={GITHUB_PATH} />
                      </svg>
                    </a>
                    <a
                      href="https://www.npmjs.com/package/jango-web"
                      target="_blank"
                      class="icon hover:opacity-60 transition-opacity"
                      rel="noreferrer"
                      aria-label="jango-web on npm"
                    >
                      <svg
                        role="img"
                        viewBox="0 0 24 24"
                        class="w-4 h-5 fill-current color-text"
                      >
                        <path d={NPM_PATH} />
                      </svg>
                    </a>
                  </div>

                  <div class="lg:hidden flex justify-end items-center">
                    <button
                      type="button"
                      id="mobile-menu-trigger"
                      aria-label="Open menu"
                      aria-expanded="false"
                      aria-haspopup="dialog"
                      class="p-3 -m-3 bg-transparent border-none cursor-pointer"
                      onClick={() => setMobileMenuOpen(!mobileMenuOpen.value)}
                    >
                      <div class="mobile-menu-icon relative w-6 h-5 cursor-pointer">
                        <div class="mobile-menu-icon-line">
                          <div class="mobile-menu-icon-line-before" />
                          <div class="mobile-menu-icon-line-after" />
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </BlurIn>

          {variant === 'full' && (
            <div class="pt-16 sm:pt-[6.5rem] 2xl:pt-[7rem] flex flex-col items-start pb-12 sm:pb-40 max-w-[1200px]">
              {breadcrumb && (
                <BlurIn>
                  <SectionSubheading>{breadcrumb}</SectionSubheading>
                </BlurIn>
              )}
              <h1
                class={`
              ${
                shrink
                  ? 'lg:text-[5.5rem] lg:leading-[0.98] md:text-7xl text-[2.6rem] leading-[1.1]'
                  : 'lg:text-[4rem] lg:leading-[1.15] md:text-5xl text-[2.25rem] leading-[1.12]'
              } font-medium max-w-5xl self-start text-left`
              }
              >
                <WordByWord>{heading}</WordByWord>
              </h1>
              <BlurIn delay={0.35}>
                <p class="mt-6 sm:text-sm text-[0.8rem] font-light font-mono opacity-80 max-w-xl sm:leading-[24px] leading-[22px] text-left">
                  {subheading}
                </p>
              </BlurIn>
              <div class={`${shrink ? 'mt-12 2xl:mt-10' : 'mt-10'} flex gap-5 flex-wrap`}>
                <BlurIn delay={0.7} distance={10}>
                  <PrimaryButton href="/docs" className="mr-5">
                    Get started
                  </PrimaryButton>
                </BlurIn>
                <BlurIn delay={0.85} distance={10}>
                  <TransparentButton
                    href="https://github.com/fumaly/jango"
                    target="_blank"
                  >
                    Github
                  </TransparentButton>
                </BlurIn>
              </div>
            </div>
          )}
        </div>
      </div>

      <MobileMenu
        open={mobileMenuOpen.value}
        close={() => setMobileMenuOpen(false)}
        items={menuItems}
      />
    </header>
  );
}
