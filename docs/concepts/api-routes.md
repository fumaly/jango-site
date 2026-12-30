# API routes

Any module under a directory named `api` inside `src/pages/` is an API route. Handlers use the standard web `Request`/`Response` objects, so they run anywhere Node's fetch APIs run.

## Your first endpoint

```ts
// src/pages/api/hello.ts
export function GET() {
  return Response.json({ hello: 'world' });
}
```

`GET /api/hello` now returns JSON. Export one function per supported HTTP method: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`.

## Handler context

Handlers receive a context object:

```ts
export interface ApiContext {
  request: Request; // the standard web Request
  params: Record<string, string>; // dynamic segments
  query: URLSearchParams; // parsed query string
  url: URL; // full request URL
}
```

Example with a dynamic segment and a body:

```ts
// src/pages/api/users/[id].ts
export async function PUT({
  params,
  request,
}: {
  params: Record<string, string>;
  request: Request;
}) {
  const body = await request.json(); // parse the JSON body
  return Response.json({ id: params.id, ...body });
}
```

```ts
// src/pages/api/search.ts
export function GET({ query }: { query: URLSearchParams }) {
  const q = query.get('q') ?? '';
  return Response.json({ q, results: search(q) });
}
```

## Responses

Return any standard `Response`:

```ts
export function GET() {
  return new Response('plain text', {
    status: 201,
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}

export function DELETE() {
  return new Response(null, { status: 204 });
}
```

Returning anything other than a `Response` is a 500 with a clear message in development.

## Status codes Jango generates

| Situation                                   | Response                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------- |
| Path matched, method not exported           | `405` with an `Allow` header                                              |
| `OPTIONS` request (no handler)              | `204` with an `Allow` header listing exported methods                     |
| Handler throws                              | `500` (development shows the message; production returns a generic error) |
| Unknown `/api/*` path                       | `404` JSON error                                                          |
| Request body over the limit (1 MiB default) | `413`                                                                     |

## Server-only

API route modules are excluded from the browser bundle. Importing an API route (or any Node builtin, or `jango-web/server`) from client-rendered code fails the build with an explanatory error. Keep shared logic in modules outside `src/pages/api/`.

## Notes

- Handlers may be async.
- The request body limit is 1 MiB by default and enforced for non-GET/HEAD requests.
- Jango does not include a database layer: bring your own data layer.
