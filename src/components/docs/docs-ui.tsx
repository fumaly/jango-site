import { state } from 'jango-web';
import { SmartLink } from '../smart-link';
import { DiscordIcon } from '../icons';
import { DOC_PAGES, DOC_SECTIONS } from '../../content/docs.generated';
import { useMountEffect } from '../../lib/mount';
import { DISCORD_SUPPORT_URL } from '../../lib/nav';

/* ------------------------------------------------------------------ */
/* Sidebar — nextjs.org-style collapsible groups with active link      */
/* ------------------------------------------------------------------ */

export function DocsSidebar({
  activeSlug,
  onNavigate,
  compact = false,
  scrollContainerId,
}: {
  activeSlug: string;
  onNavigate?: () => void;
  /** Drawer variant: collapse inactive groups and surface the site nav. */
  compact?: boolean;
  /** The scrolling element that owns this sidebar, for bringing the active link into view. */
  scrollContainerId: string;
}) {
  const activeSection = DOC_SECTIONS.find((section) => activeSlug.startsWith(section.dir + '/'));
  const collapsed = state<Record<string, boolean>>(
    compact
      ? Object.fromEntries(DOC_SECTIONS.map((section) => [section.dir, section.dir !== activeSection?.dir]))
      : {},
  );

  const sectionActive = (dir: string) => activeSlug.startsWith(dir + '/');

  // Long guides put the current page below the fold of the sidebar; scroll
  // the sidebar (not the page) so the active link is visible on load.
  useMountEffect(() => {
    const container = document.getElementById(scrollContainerId);
    const active = container?.querySelector<HTMLElement>('.docs-sidebar-link.active');
    if (!container || !active) return;
    const outer = container.getBoundingClientRect();
    const inner = active.getBoundingClientRect();
    if (inner.top < outer.top || inner.bottom > outer.bottom) {
      container.scrollTop += inner.top - outer.top - (outer.height - inner.height) / 2;
    }
  });

  return (
    <nav aria-label="Docs navigation" class="pb-8">
      {compact ? null : (
        <div class="px-2.5 pb-4 pt-4 lg:pt-2">
          <div class="flex items-center justify-between gap-3">
            <span class="font-mono text-xs uppercase tracking-widest opacity-50">Guide</span>
            <span class="font-mono text-xs px-2 py-0.5 rounded-full border border-white/15 opacity-60">
              v0.4.2
            </span>
          </div>
        </div>
      )}

      {DOC_SECTIONS.map((section) => {
        const isCollapsed = collapsed.value[section.dir] && !sectionActive(section.dir);
        return (
          <div key={section.dir}>
            <button
              class="docs-sidebar-heading"
              aria-expanded={String(!isCollapsed)}
              onClick={(e: MouseEvent) => {
                collapsed.value = {
                  ...collapsed.value,
                  [section.dir]: !isCollapsed,
                };
                // Jango writes attributes on the first render only, so the
                // disclosure state is mirrored here.
                const nowCollapsed =
                  collapsed.value[section.dir] && !sectionActive(section.dir);
                (e.currentTarget as HTMLElement).setAttribute(
                  'aria-expanded',
                  String(!nowCollapsed),
                );
              }}
            >
              {section.title}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                class={`w-3.5 h-3.5 transition-transform duration-200 ${isCollapsed ? '' : 'rotate-90'}`}
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <div class={isCollapsed ? 'hidden' : ''}>
              {DOC_PAGES.filter((page) => page.section === section.dir).map((page) => (
                <SmartLink
                  key={page.slug}
                  href={`/docs/${page.slug}`}
                  class={`docs-sidebar-link ${activeSlug === page.slug ? 'active' : ''}`}
                  onClick={onNavigate}
                >
                  {page.title}
                </SmartLink>
              ))}
            </div>
          </div>
        );
      })}

      <div>
        <SmartLink
          href="/docs/architecture"
          class={`docs-sidebar-heading !justify-start gap-2 ${activeSlug === 'architecture' ? 'text-white' : ''}`}
          onClick={onNavigate}
        >
          Architecture
        </SmartLink>
      </div>

      <a
        href={DISCORD_SUPPORT_URL}
        target="_blank"
        rel="noreferrer"
        class="docs-help-card"
      >
        <DiscordIcon class="w-5 h-5 shrink-0 mt-0.5" />
        <span class="min-w-0">
          <span class="block text-sm font-semibold text-white">Need help?</span>
          <span class="block text-xs opacity-60 leading-5">
            Join the Discord support server
          </span>
        </span>
      </a>

      {compact ? (
        <div class="mt-6 px-2.5 pt-4 border-t border-white/10">
          <span class="font-mono text-xs uppercase tracking-widest opacity-40">More</span>
          <div class="mt-2">
            <SmartLink href="/templates" class="docs-sidebar-link" onClick={onNavigate}>
              Templates
            </SmartLink>
            <SmartLink href="/examples" class="docs-sidebar-link" onClick={onNavigate}>
              Examples
            </SmartLink>
            <SmartLink href="/" class="docs-sidebar-link" onClick={onNavigate}>
              Jango home
            </SmartLink>
          </div>
        </div>
      ) : null}
    </nav>
  );
}

/**
 * The mobile drawer. Mounting the drawer is what opens it, so the mount
 * effect owns the body scroll lock, the Escape key and scrolling the active
 * link into view.
 */
export function DocsSidebarDrawer({
  activeSlug,
  onClose,
}: {
  activeSlug: string;
  onClose: () => void;
}) {
  useMountEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  });

  return (
    <div class="lg:hidden fixed inset-0 z-[100]" onClick={onClose}>
      <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        id="docs-sidebar"
        class="docs-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Guide navigation"
        onClick={(e: MouseEvent) => e.stopPropagation()}
      >
        <div class="flex items-center justify-between gap-3 px-4 h-14 shrink-0 border-b border-white/10">
          <span class="font-mono text-xs uppercase tracking-widest opacity-50">Documentation</span>
          <button
            class="inline-flex items-center justify-center w-10 h-10 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-colors"
            aria-label="Close navigation"
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-5 h-5">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div id="docs-drawer-scroll" class="flex-1 overflow-y-auto overscroll-contain px-2">
          <DocsSidebar
            activeSlug={activeSlug}
            onNavigate={onClose}
            compact
            scrollContainerId="docs-drawer-scroll"
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* "On this page" TOC with scroll-spy                                  */
/* ------------------------------------------------------------------ */

function useActiveHeading(toc: { id: string }[]) {
  const active = state('');

  useMountEffect(() => {
    if (toc.length === 0) return;
    const ids = toc.map((entry) => entry.id);
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        let current = '';
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top < 120) current = id;
        }
        if (active.value !== current) active.value = current;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  });

  return active;
}

export function OnThisPage({
  toc,
  slug,
}: {
  toc: { id: string; text: string; level: number }[];
  slug: string;
}) {
  const active = useActiveHeading(toc);

  if (toc.length === 0) return null;

  return (
    <div class="sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto">
      <p class="font-mono text-xs uppercase tracking-widest opacity-50 mb-3">
        On this page
      </p>
      {toc.map((entry) => (
        <a
          key={entry.id}
          href={`#${entry.id}`}
          class={`toc-link ${active.value === entry.id ? 'active' : ''} ${entry.level === 3 ? 'pl-6' : ''}`}
        >
          {entry.text}
        </a>
      ))}
      <div class="h-8" />
      <a
        href={`https://github.com/fumaly/jango/edit/main/docs/${slug}.md`}
        target="_blank"
        rel="noreferrer"
        class="text-xs font-mono text-white/40 hover:text-white/80 transition-colors inline-flex items-center gap-1.5"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3 h-3">
          <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
        Edit this page on GitHub
      </a>
    </div>
  );
}

/** Collapsible table of contents for narrow screens, where the rail is hidden. */
export function MobileOnThisPage({
  toc,
}: {
  toc: { id: string; text: string; level: number }[];
}) {
  if (toc.length === 0) return null;

  return (
    <details class="lg:hidden mb-8 rounded-xl border border-white/10 bg-white/[0.03]">
      <summary class="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer font-mono text-xs uppercase tracking-widest opacity-70">
        On this page
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="w-3.5 h-3.5 opacity-70"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div class="px-4 pb-4">
        {toc.map((entry) => (
          <a
            key={entry.id}
            href={`#${entry.id}`}
            class={`block py-1.5 text-sm text-white/60 hover:text-white transition-colors ${entry.level === 3 ? 'pl-4 text-[13px]' : ''}`}
          >
            {entry.text}
          </a>
        ))}
      </div>
    </details>
  );
}

/* ------------------------------------------------------------------ */
/* Search overlay (⌘K) — client-side search over the docs index        */
/* ------------------------------------------------------------------ */

/**
 * Always mounted so the ⌘K shortcut works anywhere on the docs. The overlay
 * itself is a separate component that mounts fresh each time it opens, which
 * is what re-focuses the input.
 */
export function DocsSearch({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useMountEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!open) {
          window.dispatchEvent(new CustomEvent('jango:open-search'));
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open) return null;
  return <SearchOverlay onClose={onClose} />;
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const query = state('');
  const selected = state(0);

  const results = () => {
    const q = query.value.trim().toLowerCase();
    if (!q) return DOC_PAGES.slice(0, 8);
    return DOC_PAGES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q),
    ).slice(0, 10);
  };

  useMountEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const input = document.getElementById('docs-search-input');
    input?.focus();
    return () => window.removeEventListener('keydown', onKey);
  });

  const list = results();

  return (
    <div
      class="search-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation"
    >
      <div class="search-panel" onClick={(e: MouseEvent) => e.stopPropagation()}>
        <div class="flex items-center border-b border-white/10">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            class="w-4 h-4 mx-4 text-white/40"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="docs-search-input"
            class="search-input"
            placeholder="Search the guide…"
            value={query.value}
            onInput={(e: Event) => {
              query.value = (e.target as HTMLInputElement).value;
              selected.value = 0;
            }}
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                selected.value = Math.min(selected.value + 1, list.length - 1);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                selected.value = Math.max(selected.value - 1, 0);
              } else if (e.key === 'Enter') {
                const target = list[selected.value];
                if (target) window.location.assign(`/docs/${target.slug}`);
              }
            }}
          />
          <span class="font-mono text-[10px] px-2 py-1 mr-3 rounded border border-white/15 text-white/40 whitespace-nowrap">
            ESC
          </span>
        </div>
        <div class="max-h-[60vh] overflow-y-auto py-2">
          {list.length === 0 ? (
            <p class="px-5 py-6 text-sm text-white/50">
              No results for “{query.value}”.
            </p>
          ) : (
            list.map((page, idx) => (
              <SmartLink
                key={page.slug}
                href={`/docs/${page.slug}`}
                class={`search-result ${selected.value === idx ? 'selected' : ''}`}
                onClick={onClose}
              >
                <span class="label">{page.title}</span>
                <span class="path">
                  {`/docs/${page.slug} — ${page.excerpt.slice(0, 72)}…`}
                </span>
              </SmartLink>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
