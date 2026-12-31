import { notFound } from 'jango-web/router';
import { DOC_PAGES } from '../../content/docs.generated';
import { DocArticle } from '../../components/docs/doc-page';

export const metadata = {
  title: 'Documentation — Jango',
  description:
    'The Jango guide: getting started, core concepts, the API reference, deployment and architecture.',
};

/** /docs opens the first page of Getting Started. */
export default function DocsIndex() {
  const page = DOC_PAGES.find((p) => p.slug === 'getting-started/introduction');
  if (!page) {
    throw notFound();
  }
  return <DocArticle page={page} />;
}
