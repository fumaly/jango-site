/**
 * The router `url` prop is a `URL` in the production server, while the dev
 * server and client navigation give an absolute or root-relative string.
 * Normalising all three to the pathname keeps SSR and hydration identical.
 */
export const DOCS_INDEX_SLUG = 'getting-started/introduction';

export function pathnameOf(url: string | URL | null | undefined): string {
  const raw = url instanceof URL ? url.pathname : (url ?? '/');
  const withoutQuery = raw.split(/[?#]/)[0];
  const withoutOrigin = withoutQuery.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]*/i, '');
  const pathname = withoutOrigin.startsWith('/') ? withoutOrigin : `/${withoutOrigin}`;
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
}

export function isDocsPath(pathname: string): boolean {
  return pathname === '/docs' || pathname.startsWith('/docs/');
}

export function docsSlugFromPath(pathname: string): string {
  if (pathname === '/docs') return DOCS_INDEX_SLUG;
  return pathname.startsWith('/docs/') ? pathname.slice('/docs/'.length) : '';
}
