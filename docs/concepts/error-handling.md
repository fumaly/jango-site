# Error handling

## In pages and API routes

Unhandled errors become 500 responses:

- **Development**: the error page shows the message and a stack trace (pages) or the error message (API JSON).
- **Production**: the message is replaced with a generic `Internal Server Error` so internal details never leak, while the full error is logged to the server console.

```ts
// API routes: throw or return error responses
export function GET() {
  const user = findUser();
  if (user === undefined) {
    return Response.json({ error: 'not found' }, { status: 404 });
  }
  return Response.json({ user });
}
```

## Not-found pages

- Missing pages render the custom `src/pages/404.tsx` if present, otherwise a built-in 404 page.
- Missing `/api/*` paths return JSON 404s.
- Method mismatches on pages return `405` with `Allow`; on API routes, `405` + `Allow` (or `204` for `OPTIONS`).

## Build errors

`jango dev` and `jango build` report compile errors with file, line and column, a code frame, and a hint when the cause is a server-only import in client code:

```
✖ Build failed  src/pages/index.tsx:3:22
  [jango] Cannot import Node.js module "fs" in client code. This module is server-only.
  3 | import { readFileSync } from 'node:fs';
```

In `jango dev`, the previous working bundle keeps serving while a rebuild fails; errors appear in the terminal and the browser overlay.

## Configuration errors

Invalid configuration values, unknown keys, or a config file without a default export fail the command immediately with a pointer to the field:

```
[jango] server.port must be an integer between 0 and 65535, received 99999.
```

## Security defaults

- All rendered text and attribute values are escaped.
- `javascript:`/`vbscript:` URLs are refused; `data:` URLs limited to images and fonts.
- No raw HTML injection channel exists (`dangerouslySetInnerHTML` is ignored with a warning).
- Static file serving resolves and confines paths to the static root (traversal attempts get 403s), null bytes are rejected.
- Request bodies are capped at 1 MiB (413 beyond).
- Responses get `X-Content-Type-Options: nosniff`.
- Server-only modules (API routes, `jango-web/server`, Node builtins) cannot reach the browser bundle.
- Production error responses never include stack traces or internal messages.
