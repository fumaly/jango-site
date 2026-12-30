import { notFound, useHead, useParams } from 'jango-web';
import type { LoaderContext } from 'jango-web/router';
import { DOC_PAGES } from '../../content/docs.generated';
import { DocArticle } from '../../components/docs/doc-page';

/**
 * Validates the slug before render: an unknown guide page renders the
 * not-found boundary with a 404 status instead of the route error boundary.
 */
export function loader({ params }: LoaderContext) {
  const slug = (params.slug ?? '').replace(/\/+$/, '');
  const page = DOC_PAGES.find((p) => p.slug === slug);
  if (!page) {
    notFound(`No guide page at /docs/${slug}`);
  }
  return { slug: page!.slug };
}

/**
 * Every guide page resolves through the catch-all: /docs/<section>/<page>.
 */
export default function DocPageView() {
  const params = useParams<{ slug: string }>();
  const slug = (params.slug ?? '').replace(/\/+$/, '');
  const page = DOC_PAGES.find((p) => p.slug === slug);
  if (!page) {
    // The loader already guards this; kept for direct renders.
    notFound();
  }

  useHead({
    title: `${page!.title} — Jango Docs`,
    description: page!.excerpt.slice(0, 160),
  });

  return <DocArticle page={page!} />;
}
