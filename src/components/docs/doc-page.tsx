import type { DocPage } from '../../content/docs.generated';
import { DOC_PAGES } from '../../content/docs.generated';
import { Markdown } from '../../lib/markdown';
import { OnThisPage } from './docs-ui';
import { SmartLink } from '../smart-link';

/**
 * The documentation article layout: breadcrumb, article column (markdown) and
 * the "On this page" TOC rail — mirroring the nextjs.org docs reading
 * experience.
 */
export function DocArticle({ page }: { page: DocPage }) {
  const parent =
    page.section === ''
      ? null
      : DOC_PAGES.find((p) => p.slug.startsWith(page.section + '/'));

  return (
    <div class="flex-1 min-w-0">
      <div class="mx-auto max-w-[1440px] grid lg:grid-cols-[1fr_240px] gap-10 px-6 lg:px-12 xl:px-16">
        <div class="min-w-0 max-w-[760px] mx-auto lg:mx-0 lg:mx-0">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            class="flex items-center gap-2 font-mono text-xs text-white/45 pt-10 pb-2"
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

          <div class="pb-16">
            <Markdown source={page.markdown} />
          </div>

          {/* Prev / next */}
          <div class="grid sm:grid-cols-2 gap-4 pb-16">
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
      {parent ? null : null}
    </div>
  );
}
