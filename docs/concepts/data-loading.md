# Data loading

Route modules export a `loader` to fetch data before rendering. Loaders run on the server for the initial request and through the data endpoint (`/_jango/data`) during client navigation.

```tsx
// src/pages/blog/[slug].tsx
import { useLoaderData, type LoaderContext } from 'jango-web/router';

export async function loader({ params, query }: LoaderContext) {
  const post = await db.posts.findBySlug(params.slug);
  if (post === null) {
    throw new Error('Post not found');
  }
  return { ...post, preview: query.get('preview') === '1' };
}

export default function Post() {
  const post = useLoaderData<{ title: string; body: string }>();
  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
    </article>
  );
}
```

## Loader context

| Field     | Type                     | Description              |
| --------- | ------------------------ | ------------------------ |
| `params`  | `Record<string, string>` | Decoded route parameters |
| `query`   | `URLSearchParams`        | Query string             |
| `request` | `Request`                | The original request     |
| `url`     | `URL`                    | Parsed request URL       |

The value a loader returns is available to the page with `useLoaderData<T>()`. A loader may also return a `Response` (for example `Response.json`) when an API-style payload is required.

## Layout loaders

Every route level may export a loader, including layouts:

```tsx
// src/pages/dashboard/layout.tsx
import { useLoaderData } from 'jango-web/router';

export async function loader() {
  return { user: await currentUser() };
}

export default function Layout({ children }) {
  const { user } = useLoaderData<{ user: { name: string } }>();
  return <section data-user={user.name}>{children}</section>;
}
```

Layout loaders and page loaders run in parallel. `useLoaderData()` returns the loader result for the nearest layout or page: inside a layout it returns that layout's data, inside a page it returns the page's data. Layout data is passed to descendant components through context, not by replacing the page's value.

## Server rendering and hydration

For the initial request the server runs loaders before rendering and serializes the results into the document. The client uses the same data during hydration, so no second request is made. On client navigation the router fetches the next route's data, updates the route snapshot and re-renders layouts and the page.

## Caching

Client data is cached per route path + query:

- `data.staleTime` in `jango.config.ts` controls how long a cached entry stays fresh (default 30 seconds).
- Navigating to a fresh entry renders from cache; otherwise the data is fetched again.
- `router.revalidate()` clears the cache; `router.refresh()` reloads the current route's data.
- In-flight requests for the same URL are deduplicated.
- Data endpoints send `Cache-Control: no-store` so user-specific data is not cached by intermediaries.

## Loading and errors

- Export `loading.tsx` in a route segment to render while loaders are pending during navigation.
- Throw from a loader to trigger the nearest `error.tsx`.
- `useNavigation()` reports `{ state: 'idle' | 'loading' | 'submitting', path, method }`.
- Unmatched URLs render the nearest not-found boundary.

```tsx
// src/pages/dashboard/loading.tsx
export default function Loading() {
  return <p>Loading dashboard...</p>;
}
```

## Related

- [Routing](./routing.md)
- [Forms](./forms.md)
- [Server actions](./server-actions.md)
