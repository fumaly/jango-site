import { state, type Props } from 'jango-web';
import { Header } from '../components/domain/header';
import { Footer } from '../components/domain/footer';
import { DocsSidebar, DocsSidebarDrawer, DocsSearch } from '../components/docs/docs-ui';
import { SmartLink } from '../components/smart-link';
import { useMountEffect } from '../lib/mount';
import { DOC_MENU_ITEMS } from '../lib/nav';
import { DOCS_INDEX_SLUG, docsSlugFromPath, isDocsPath, pathnameOf } from '../lib/route-path';
import { DOC_PAGES } from '../content/docs.generated';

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
  const pathname = pathnameOf(url instanceof URL || typeof url === 'string' ? url : undefined);

  // The outer element stays constant across routes; only the branch inside
  // changes, so navigation never swaps the root structure (see the note
  // above).
  return (
    <div class="min-h-screen flex flex-col bg-bg">
      {isDocsPath(pathname) ? (
        <DocsShell pathname={pathname}>{children}</DocsShell>
      ) : (
        children
      )}
    </div>
  );
}

/**
 * The docs chrome — the nextjs.org-style reading experience: header,
 * breadcrumb bar with search, guide sidebar, content column, footer.
 *
 * Desktop keeps the marketing header above the breadcrumb bar. On mobile that
 * header would stack a second, taller navigation panel on top of the docs
 * bar, so the docs bar becomes the single compact header: menu, logo, search.
 */
function DocsShell({ children, pathname }: { children: Props['children']; pathname: string }) {
  const sidebarOpen = state(false);
  const searchOpen = state(false);

  const activeSlug = docsSlugFromPath(pathname) || DOCS_INDEX_SLUG;
  const activePage = DOC_PAGES.find((page) => page.slug === activeSlug);

  useMountEffect(() => {
    const openSearch = () => {
      searchOpen.value = true;
    };
    window.addEventListener('jango:open-search', openSearch);
    return () => window.removeEventListener('jango:open-search', openSearch);
  });

  const closeSidebar = () => {
    sidebarOpen.value = false;
  };

  return (
    <div class="contents">
      <div class="hidden lg:block">
        <Header menuItems={DOC_MENU_ITEMS} activeId="docs" variant="menu" />
      </div>

      <div class="sticky top-0 z-40 bg-[#0b0b0b]/90 backdrop-blur-md border-b border-white/10">
        <div class="mx-auto max-w-[1440px] px-4 lg:px-8 h-14 lg:h-16 flex items-center gap-3 lg:gap-4">
          <button
            class="lg:hidden -ml-1.5 inline-flex items-center justify-center w-10 h-10 rounded-lg text-white/75 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Open the guide navigation"
            aria-haspopup="dialog"
            aria-controls="docs-sidebar"
            onClick={() => {
              sidebarOpen.value = true;
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-5 h-5">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>

          <SmartLink href="/" class="lg:hidden flex items-center shrink-0" aria-label="Jango home">
            <img src="/logo.svg" alt="Jango" class="h-5" />
          </SmartLink>

          <span class="lg:hidden font-mono text-xs uppercase tracking-widest opacity-50 truncate">
            {activePage && activePage.section !== '' ? activePage.sectionTitle : 'Docs'}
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
            class="ml-auto inline-flex items-center gap-2.5 p-2.5 lg:px-4 lg:py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 transition-colors text-sm text-white/60"
            onClick={() => {
              searchOpen.value = true;
            }}
            aria-label="Search documentation"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-4 h-4">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span class="hidden sm:inline">Search documentation…</span>
            <span class="hidden sm:inline font-mono text-[10px] px-1.5 py-0.5 rounded border border-white/20">
              ⌘K
            </span>
          </button>
        </div>
      </div>

      <div class="flex-1 mx-auto w-full max-w-[1440px] px-0 flex">
        {/* Desktop sidebar */}
        <aside class="hidden lg:block w-[280px] shrink-0">
          <div
            id="docs-sidebar-scroll"
            class="sticky top-16 h-[calc(100vh-64px)] overflow-y-auto px-5 border-r border-white/10"
          >
            <DocsSidebar activeSlug={activeSlug} scrollContainerId="docs-sidebar-scroll" />
          </div>
        </aside>

        {sidebarOpen.value ? <DocsSidebarDrawer activeSlug={activeSlug} onClose={closeSidebar} /> : null}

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
