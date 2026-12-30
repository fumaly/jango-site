# Middleware

Middleware wraps every request before routing. A project may define `src/middleware.ts` (or `.tsx`):

```ts
import { defineMiddleware } from 'jango-web/server';

export default defineMiddleware(async (context, next) => {
  const started = Date.now();
  const response = await next();
  response.headers.set('x-response-time', `${Date.now() - started}ms`);
  return response;
});
```

Middleware is a function `(context, next) => Response`. Calling `next()` continues the chain; returning a response short-circuits it.

## Context

| Field     | Type                   | Description                           |
| --------- | ---------------------- | ------------------------------------- |
| `request` | `Request`              | Standard web request                  |
| `url`     | `URL`                  | Parsed URL                            |
| `cookies` | `CookieJar`            | Read/write cookies for this response  |
| `locals`  | `Map<string, unknown>` | Per-request values for later handlers |

Cookies written through `context.cookies` are attached to the final response, including redirects.

## Examples

Authentication gate:

```ts
import { defineMiddleware } from 'jango-web/server';

export default defineMiddleware(async ({ url, cookies }, next) => {
  if (url.pathname.startsWith('/dashboard') && cookies.get('session') === undefined) {
    return new Response(null, { status: 303, headers: { location: '/login' } });
  }
  return next();
});
```

Security headers:

```ts
export default defineMiddleware(async (_context, next) => {
  const response = await next();
  response.headers.set('x-content-type-options', 'nosniff');
  response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
  return response;
});
```

## Ordering and errors

- Middleware runs before static assets, API routes, pages and actions.
- A middleware may throw; Jango converts uncaught errors into a safe `500` response without leaking stack traces in production.
- Calling `next()` more than once throws a development error.
- Multiple middleware functions can be composed with `composeMiddleware([a, b], terminal)`.

## Server handlers

The same primitives are available when embedding Jango:

```ts
import { createServer, composeMiddleware, defineMiddleware } from 'jango-web/server';

const server = await createServer(handler, { port: 3000 });
```

`createServer` provides graceful shutdown, request body limits and standard `Request`/`Response` bridging.
