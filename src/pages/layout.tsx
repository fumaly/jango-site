import { state, type Props } from 'jango-web';
import { Header } from '../components/domain/header';
import { Footer } from '../components/domain/footer';
import { DocsSidebar, DocsSearch } from '../components/docs/docs-ui';
import { SmartLink } from '../components/smart-link';
import { useMountEffect } from '../lib/mount';
import { DOC_MENU_ITEMS } from '../lib/nav';

/**
 * The single root layout shared by every route.
 *
 * Why one layout instead of `docs/layout.tsx` for the guide? jango-web 0.4.0
 * has a DOM-patching issue when a *nested* layout mounts or unmounts during
 * client navigation (an `insertBefore` NotFoundError from the RouterRoot
 * effect; the page recovers, but the error lands in the console on every
 * navigation). Keeping one root layout — with the docs chrome as a branch
 * instead of a separate layout file — renders the identical tree through the
 * same component, so navigation only swaps page subtrees and never hits the
 * bug. Reproduced and verified against a minimal two-page app.
 */
export default function RootLayout({ children, url }: Props) {
  const currentUrl = typeof url === 'string' ? url : '/';
  const isDocs = currentUrl.replace(/\/$/, '').startsWith('/docs');

  // The outer element stays constant across routes; only the branch inside
  // changes, so navigation never swaps the root structure (see the note
  // above).
  return (
    <div class="min-h-screen flex flex-col bg-bg">
      {isDocs ? (
        <DocsShell url={currentUrl || '/docs'}>{children}</DocsShell>
      ) : (
        children
      )}
    </div>
  );
}

/**
 * The docs chrome: compact utility bar, guide index, reading column and
 * footer. It stays visually separate from the marketing hero.
 */
function DocsShell({ children, url }: { children: Props['children']; url: string }) {
  const sidebarOpen = state(false);
  const searchOpen = state(false);

  useMountEffect(() => {
    const openSearch = () => {
      searchOpen.value = true;
    };
    window.addEventListener('jango:open-search', openSearch);
    return () => window.removeEventListener('jango:open-search', openSearch);
  });

  let activeSlug = 'getting-started/introduction';
  try {
    const pathname = new URL(url).pathname.replace(/\/$/, '');
    if (pathname.startsWith('/docs/')) {
      activeSlug = pathname.slice('/docs/'.length);
    } else if (pathname === '/docs') {
      activeSlug = 'getting-started/introduction';
    }
  } catch {
    // keep the default
  }

  return (
    <div class="contents">
      <Header menuItems={DOC_MENU_ITEMS} activeId="docs" variant="menu" />

      <div class="sticky top-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur-md border-b border-white/10">
        <div class="mx-auto max-w-[1440px] px-5 lg:px-8 h-16 flex items-center gap-4">
          <button
            class="lg:hidden flex items-center gap-2 text-sm font-semibold"
            aria-label="Toggle navigation"
            aria-expanded={sidebarOpen.value ? 'true' : 'false'}
            onClick={() => {
              sidebarOpen.value = !sidebarOpen.value;
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="w-5 h-5"
            >
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
          <span class="lg:hidden font-mono text-xs opacity-60 truncate">
            /docs
          </span>

          <div class="hidden lg:flex items-center gap-2 font-mono text-xs text-white/50">
            <SmartLink href="/" class="hover:text-white transition-colors">
              Jango
            </SmartLink>
            <span>/</span>
            <SmartLink href="/docs" class="hover:text-white transition-colors">
              Docs
            </SmartLink>
          </div>

          <button
            class="ml-auto flex items-center gap-2.5 border border-white/15 bg-white/[0.03] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/55 transition-colors hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
            onClick={() => {
              searchOpen.value = true;
            }}
            aria-label="Search documentation"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              class="w-4 h-4"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span class="hidden sm:inline">Search documentation…</span>
            <span class="hidden border border-white/20 px-1.5 py-0.5 font-mono text-[9px] sm:inline">
              ⌘K
            </span>
          </button>
        </div>
      </div>

      <div class="flex-1 mx-auto w-full max-w-[1440px] px-0 flex">
        {/* Desktop sidebar */}
        <aside class="hidden lg:block w-[280px] shrink-0">
          <div class="sticky top-16 h-[calc(100vh-64px)] overflow-y-auto px-5 border-r border-white/10">
            <DocsSidebar activeSlug={activeSlug} />
          </div>
        </aside>

        {/* Mobile sidebar drawer */}
        {sidebarOpen.value ? (
          <div
            class="lg:hidden fixed inset-0 z-[100]"
            onClick={() => (sidebarOpen.value = false)}
          >
            <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <div
              class="absolute left-0 top-0 bottom-0 w-[300px] bg-[var(--color-surface)] border-r border-white/10 overflow-y-auto px-4 py-4"
              onClick={(e: MouseEvent) => e.stopPropagation()}
            >
              <div class="mb-4 flex items-center justify-between border-b border-white/10 px-2 pb-4">
                <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                  Navigation
                </span>
                <button
                  type="button"
                  aria-label="Close navigation"
                  class="grid h-8 w-8 place-items-center border border-white/12 text-white/60 transition-colors hover:border-[var(--primary-color)] hover:text-[var(--primary-color)]"
                  onClick={() => (sidebarOpen.value = false)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    class="h-4 w-4"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <DocsSidebar
                activeSlug={activeSlug}
                onNavigate={() => (sidebarOpen.value = false)}
              />
            </div>
          </div>
        ) : null}

        {children}
      </div>

      <DocsSearch
        open={searchOpen.value}
        onClose={() => {
          searchOpen.value = false;
        }}
      />

      <Footer />
    </div>
  );
}
