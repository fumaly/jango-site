import { useMountEffect } from '../../lib/mount';
import { DiscordIcon } from '../icons';
import { DISCORD_SUPPORT_URL } from '../../lib/nav';
import { SmartLink } from '../smart-link';

export interface MobileMenuItem {
  label: string;
  href: string;
}

export interface MobileMenuProps {
  open: boolean;
  close: () => void;
  items: MobileMenuItem[];
}

/**
 * Port of the marketing `MobileMenu`: a full-screen drawer with staggered,
 * rotating link entrances. Open state is owned by the parent header, so this
 * stays a pure component except for the body-scroll lock.
 */
export function MobileMenu({ open, close, items }: MobileMenuProps) {
  useMountEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      class="fixed block lg:hidden left-0 top-0 w-full h-full bg-[#111111] z-50 flex flex-col justify-center overflow-y-auto p-6 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      style={{
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        opacity: open ? '1' : '0',
        // `visibility` also removes the closed drawer from the tab order and
        // the accessibility tree, which `opacity: 0` alone would not do.
        visibility: open ? 'visible' : 'hidden',
        transition:
          'transform 0.25s ease-in-out, opacity 0.15s ease-in-out, visibility 0s linear 0.25s',
        pointerEvents: open ? 'auto' : 'none',
      }}
    >
      <button
        type="button"
        class="absolute top-4 right-4 w-11 h-11 cursor-pointer bg-transparent border-none"
        aria-label="Close menu"
        onClick={close}
      >
        <div class="w-full h-[2px] bg-white rotate-45 absolute top-1/2 left-0" />
        <div class="w-full h-[2px] bg-white -rotate-45 absolute top-1/2 left-0" />
      </button>
      <div class="flex flex-col uppercase text-[2rem] sm:text-4xl font-semibold">
        {items.map((item, index) => (
          <div key={item.href} class="mb-2">
            <SmartLink
              href={item.href}
              class="mobile-menu-link flex will-change-transform items-end"
              onClick={close}
              style={{
                animationDelay: `${index * 0.1}s`,
                ...(open ? {} : { animation: 'none' }),
              }}
            >
              <span>{item.label}</span>
              <span class="ml-2 text-sm font-normal opacity-50">{index + 1}</span>
            </SmartLink>
          </div>
        ))}
      </div>
      <div class="mt-10 flex flex-row items-center justify-center opacity-100">
        <div class="flex items-center justify-center space-x-5">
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
            class="icon hover:opacity-60 transition-opacity"
            rel="noreferrer"
            aria-label="GitHub"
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
            aria-label="npm"
          >
            <svg
              role="img"
              viewBox="0 0 24 24"
              class="w-5 h-5 fill-current color-text"
            >
              <path d={NPM_PATH} />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}

export const GITHUB_PATH =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';

export const NPM_PATH =
  'M0 7.322l2.638-.68v9.614l3.742-.982V5.644l2.598.68V2.52L0 4.912v2.41zM11.67 13.67l2.595.68V6.42l-2.596.68v6.57zm0-9.374l2.596-.68V.552L11.67 1.23v3.066zM15.837 17.044l2.597.68V4.13l-2.597.68v12.234zM19.273 4.637v12.253L24 18.113V8.766l-2.257-.591v-3.26l-2.47.722z';
