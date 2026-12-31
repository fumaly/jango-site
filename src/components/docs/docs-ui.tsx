import { state } from 'jango-web';
import { SmartLink } from '../smart-link';
import { DOC_PAGES, DOC_SECTIONS } from '../../content/docs.generated';
import { useMountEffect } from '../../lib/mount';

/* ------------------------------------------------------------------ */
/* Sidebar: collapsible sections with a highlighted active page          */
/* ------------------------------------------------------------------ */

export function DocsSidebar({
  activeSlug,
  onNavigate,
}: {
  activeSlug: string;
  onNavigate?: () => void;
}) {
  // Groups default open on desktop; the mobile drawer uses the same state.
  const collapsed = state<Record<string, boolean>>({});

  const sectionActive = (dir: string) => activeSlug.startsWith(dir + '/');

  return (
    <nav aria-label="Docs navigation" class="pb-10">
      <div class="px-2.5 pb-4 pt-2">
        <div class="flex items-center justify-between">
          <span class="font-mono text-xs uppercase tracking-widest opacity-50">
            Guide
          </span>
          <span class="border border-white/15 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] opacity-60">
            v0.4.0
          </span>
        </div>
      </div>

      {DOC_SECTIONS.map((section) => {
        const isCollapsed = collapsed.value[section.dir] && !sectionActive(section.dir);
        return (
          <div key={section.dir}>
            <button
              class="docs-sidebar-heading"
              aria-expanded={!isCollapsed}
              onClick={() => {
                collapsed.value = {
                  ...collapsed.value,
                  [section.dir]: !isCollapsed,
                };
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
              {DOC_PAGES.filter((p) => p.section === section.dir).map((page) => (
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
        >
          Architecture
        </SmartLink>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* "On this page" TOC with scroll-spy                                  */
/* ------------------------------------------------------------------ */

export function OnThisPage({
  toc,
  slug,
}: {
  toc: { id: string; text: string; level: number }[];
  slug: string;
}) {
  const active = state('');

  useMountEffect(() => {
    if (toc.length === 0) return;
    const ids = toc.map((t) => t.id);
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
        <div class="max-h-[50vh] overflow-y-auto py-2">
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
