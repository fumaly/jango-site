# Routing

Routes are discovered from the filesystem. There is no route configuration file.

## File conventions

| File                                | Route              | Type                |
| ----------------------------------- | ------------------ | ------------------- |
| `src/pages/index.tsx`               | `/`                | page                |
| `src/pages/about.tsx`               | `/about`           | page                |
| `src/pages/blog/index.tsx`          | `/blog`            | page                |
| `src/pages/blog/[slug].tsx`         | `/blog/:slug`      | page                |
| `src/pages/docs/[...path].tsx`      | `/docs/*path`      | page (one or more)  |
| `src/pages/shop/[[...path]].tsx`    | `/shop/*path?`     | page (zero or more) |
| `src/pages/api/users.ts`            | `/api/users`       | API route           |
| `src/pages/api/users/[id].ts`       | `/api/users/:id`   | API route           |
| `src/pages/404.tsx`                 | not-found page     | page                |
| `src/pages/not-found.tsx`           | not-found renderer | page (boundary)     |
| `src/pages/dashboard/layout.tsx`    | `/dashboard/**`    | nested layout       |
| `src/pages/dashboard/loading.tsx`   | `/dashboard/**`    | loading boundary    |
| `src/pages/dashboard/error.tsx`     | `/dashboard/**`    | error boundary      |
| `src/pages/(marketing)/pricing.tsx` | `/pricing`         | route group         |

- `index.tsx` maps to the directory's path.
- `[name]` is a dynamic segment; `[...name]` is a catch-all (one or more segments); `[[...name]]` is an optional catch-all (zero or more segments).
- Directories named `api` contain API routes. They are never included in the browser route table.
- A directory wrapped in parentheses, such as `(marketing)`, is a route group: it can hold a shared `layout.tsx` without adding a URL segment.
- Files starting with `_` or `.` are ignored, so components and helpers can be co-located with pages.

## Precedence

Static segments beat dynamic segments, and dynamic segments beat catch-alls. `/blog/new` matches `blog/new.tsx` before `blog/[slug].tsx`. Identical route patterns are rejected at discovery time with `RouteConflictError`, naming both files.

Catch-alls must be the last segment in a route.

## Page props

Pages receive route context as props:

```tsx
export default function BlogPost({
  params,
  query,
  url,
  route,
}: {
  params: Record<string, string>;
  query: URLSearchParams;
  url: string;
  route: { path: string };
}) {
  const from = query.get('from') ?? 'nowhere';
  return (
    <h1>
      {params.slug} by {from}
    </h1>
  );
}
```

- `params`: decoded route parameters. Catch-alls join the remaining segments with `/`.
- `query`: `URLSearchParams`.
- `url`: the full request URL.
- `route.path`: the matched pattern, for example `/blog/:slug`.

The same values are available through hooks inside any component rendered for the route:

```tsx
import { useParams, useQuery, useRoute } from 'jango-web/router';

const params = useParams();
const query = useQuery();
const route = useRoute();
```

Trailing slashes are normalized (`/about/` matches `/about`). Invalid percent-encoding returns `400`.

## Nested layouts

A `layout.tsx` wraps every page below its directory. Layouts nest from the root down:

```
src/pages/dashboard/layout.tsx           -> outermost for /dashboard/**
src/pages/dashboard/settings/layout.tsx  -> inner for /dashboard/settings/**
```

A layout receives `children` and the same route props as a page:

```tsx
import type { Props } from 'jango-web';

export default function DashboardLayout({ children }: Props) {
  return (
    <section class="dashboard">
      <nav>...</nav>
      <main>{children}</main>
    </section>
  );
}
```

Layouts can export their own `loader`. Its data is available with `useLoaderData()` inside that layout. See [Data loading](./data-loading.md).

## Loading and error boundaries

- `loading.tsx` renders while a route's loader is pending during client navigation.
- `error.tsx` renders when a loader or page in that segment throws. It receives `{ error, reset }`.
- `not-found.tsx` renders for unmatched URLs.
- `404.tsx` is the legacy full-page not-found page.

## Client navigation

```tsx
import { Link, navigate, useRouter } from 'jango-web/router';

<Link href="/dashboard">Dashboard</Link>;

await navigate('/dashboard');
```

`navigate()` loads the route's modules and data, updates the history state and patches the DOM. `<Link>` intercepts plain left clicks and falls back to a normal navigation for modifier keys, `target` and non-HTTP URLs. `useRouter()` returns the router with `navigate`, `revalidate`, `refresh`, `submit` and `prefetch`.

## Redirects

Loaders and actions can throw a redirect:

```ts
import { redirect } from 'jango-web/router';

export async function loader() {
  throw redirect('/login');
}
```

The client router follows redirects during navigation and form submission. A redirect from a form action is applied after the mutation completes.

## API routes

API routes are separate from pages:

```ts
// src/pages/api/users.ts
export async function GET(request: Request) {
  return Response.json({ users: [] });
}

export async function POST(request: Request) {
  const body = await request.json();
  return Response.json({ created: body }, { status: 201 });
}
```

Supported method exports are `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD` and `OPTIONS`. An unsupported method returns `405` with an `Allow` header. Unknown `/api/*` paths return a JSON 404 rather than HTML.

## 404s

Create `src/pages/not-found.tsx` for a boundary-style not-found renderer, or `src/pages/404.tsx` for a full page. Without either, Jango serves its built-in not-found page.

## Route manifests

`jango dev` and `jango build` generate manifests. After a build:

- `dist/server/manifest.json` lists every route, kind, segments, source file, layouts and actions.
- `dist/client/manifest.json` maps page routes to their client entry and CSS.

`jango routes` prints a table; `jango inspect --json` prints the full resolved route and action metadata.
