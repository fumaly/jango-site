import type { DocPage } from '../../content/docs.generated';
import { Markdown } from '../../lib/markdown';
import { MobileOnThisPage, OnThisPage } from './docs-ui';
import { SmartLink } from '../smart-link';

/**
 * The documentation article layout: breadcrumb, article column (markdown) and
 * the "On this page" TOC rail.
 *
 * The single column is declared explicitly as `minmax(0, 1fr)` for mobile.
 * An implicit grid track takes its max-content size from the widest child —
 * a wide code block or the file-convention table — which used to push the
 * article past the viewport and clip the text instead of scrolling it.
 */
export function DocArticle({ page }: { page: DocPage }) {
  return (
    <div class="flex-1 min-w-0">
      <div class="mx-auto w-full max-w-[1440px] grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_240px] gap-10 px-4 sm:px-6 lg:px-12 xl:px-16">
        <div class="min-w-0 w-full max-w-[760px] mx-auto lg:mx-0">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            class="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-white/45 pt-6 lg:pt-10 pb-2"
          >
            <SmartLink href="/" class="hover:text-white transition-colors">
              Jango
            </SmartLink>
            <span>/</span>
            <SmartLink href="/docs" class="hover:text-white transition-colors">
              Docs
            </SmartLink>
            {page.section !== '' ? (
              <>
                <span>/</span>
                <span class="text-white/45">{page.sectionTitle}</span>
              </>
            ) : null}
          </nav>

          <MobileOnThisPage toc={page.toc} />

          <div class="pb-12 lg:pb-16">
            <Markdown source={page.markdown} />
          </div>

          {/* Prev / next */}
          <div class="grid sm:grid-cols-2 gap-4 pb-12 lg:pb-16">
            {page.prev ? (
              <SmartLink
                href={`/docs/${page.prev.slug}`}
                class="group rounded-2xl border border-white/10 hover:border-white/25 p-5 transition-colors"
              >
                <span class="font-mono text-xs text-white/40 block mb-1.5">
                  ← Previous
                </span>
                <span class="font-semibold group-hover:opacity-80">
                  {page.prev.title}
                </span>
              </SmartLink>
            ) : (
              <span />
            )}
            {page.next ? (
              <SmartLink
                href={`/docs/${page.next.slug}`}
                class="group rounded-2xl border border-white/10 hover:border-white/25 p-5 transition-colors text-right sm:col-start-2"
              >
                <span class="font-mono text-xs text-white/40 block mb-1.5">
                  Next →
                </span>
                <span class="font-semibold group-hover:opacity-80">
                  {page.next.title}
                </span>
              </SmartLink>
            ) : null}
          </div>
        </div>

        {/* TOC rail */}
        <div class="hidden lg:block pt-10">
          <OnThisPage toc={page.toc} slug={page.slug} />
        </div>
      </div>
    </div>
  );
}
