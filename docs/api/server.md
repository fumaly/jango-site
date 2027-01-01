# API reference: server (`jango-web/server`)

```ts
import { createServer, createRequestHandler, renderToString } from 'jango-web/server';
```

## `createServer(options): JangoServer`

```ts
interface CreateServerOptions {
  port?: number; // default 3000; 0 = ephemeral
  host?: string; // default 'localhost'
  handler: (request: Request) => Promise<Response>;
  maxBodyBytes?: number; // default 1 MiB
  trustProxy?: boolean; // honour X-Forwarded-Host/Proto; default false
}

interface JangoServer {
  listen(options?: { port?: number; host?: string }): Promise<ListenInfo>;
  close(options?: { timeout?: number }): Promise<void>;
  readonly listening: boolean;
  readonly port: number;
}

interface ListenInfo {
  port: number;
  host: string;
  url: string;
}
```

Runs a Node.js HTTP server that speaks the standard web `Request`/`Response` objects:

```ts
const server = createServer({
  port: 3000,
  handler: async (request) => new Response(`hello ${new URL(request.url).pathname}`),
});
const info = await server.listen();
console.log(info.url);
```

`close()` stops accepting connections, closes idle keep-alive sockets and resolves. With
`close({ timeout })`, in-flight requests get up to `timeout` milliseconds to finish before their
sockets are destroyed; the generated production server uses a 10 s grace period on SIGINT/SIGTERM.

## `createRequestHandler(options): RequestHandler`

The full Jango pipeline as a pure function: static assets, route matching, API routes, page rendering, 404/405/500 handling:

```ts
const handler = createRequestHandler({
  app: App,                    // layout component or null
  routes,                      // RouteRecord[]
  notFoundRoute,               // optional 404 route record
  assets: { pages: { '/': { js: '/chunks/x.js', css: [] } } },
  mode: 'production',
  appName: 'My App',
  appDescription: '',
  staticDir: './dist/client',  // null in dev
  onError?: (error, request) => void,
});
```

This is the same handler the generated production server uses.

## `renderToString(input): string`

Renders a VNode or any render result to HTML. Deterministic; components run synchronously (async components throw); event handlers are never emitted; all text and attribute values are escaped.

## Streaming and documents

| Export                            | Description                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `renderPageToString(input, opts)` | Async SSR; returns `{ html, head }`                                             |
| `renderToStream(input)`           | `ReadableStream<Uint8Array>` of the application body (no progressive hydration) |
| `renderDocument(options)`         | HTML document shell with head, assets, state and nonce                          |
| `serializeInlineJson(value)`      | Safe inline JSON for the document state                                         |

See [SSR and hydration](../concepts/ssr-and-hydration.md) for the streaming contract.

## Middleware, cookies and context

```ts
import {
  composeMiddleware,
  createRequestContext,
  defineMiddleware,
  getRequestContext,
  tryGetRequestContext,
} from 'jango-web/server';
```

- `defineMiddleware(fn)`: identity helper for `(context, next) => Response`.
- `composeMiddleware(list, terminal)`: compose a chain, rejecting multiple `next()` calls.
- `createRequestContext(request, params)`: build a context with a cookie jar.
- `getRequestContext()` / `tryGetRequestContext()`: access the active request from loaders, actions, API routes and middleware.
- `parseCookieHeader`, `serializeCookie`, `CookieJar`, `CookieError`: cookie helpers with validation.
- `loadSession(cookies, options)` (also exported as `createSession`), `commitSession`, `destroySession`, `signSessionPayload`, `verifySessionPayload`: signed session helpers. Secrets must be at least 32 characters.

## Server actions

| Export                                   | Description                                |
| ---------------------------------------- | ------------------------------------------ |
| `invokeActionById(id, request, options)` | Execute a registered action from a request |
| `encodeActionResult(value)`              | Serialize an action result                 |
| `ensureCsrfToken(cookies, secure)`       | Issue/read the readable `jango_csrf` token |
| `validateCsrf(request, options)`         | Same-origin + double-submit validation     |
| `createCsrfToken()`                      | Generate a random token                    |

Action discovery (`discoverActionModules`) is exported by `@fumaly/jango-bundler`; the server consumes the generated registry. Action implementations are never included in the client bundle.

## Other exports

| Export                                           | Description                           |
| ------------------------------------------------ | ------------------------------------- |
| `nodeToWebRequest(req, maxBytes)`                | Node request → web `Request`          |
| `sendWebResponse(res, response, isHead?)`        | Web `Response` → Node response        |
| `renderDocument(options)`                        | HTML document shell                   |
| `resolveStaticFile(root, path)`                  | Traversal-safe static file resolution |
| `staticFileResponse(file, path)`                 | Static file as a `Response`           |
| `contentTypeFor(file)` / `cacheControlFor(path)` | Content type / cache header helpers   |
| `HttpError`, `RequestBodyTooLargeError`          | Error types                           |
| `DEFAULT_MAX_BODY_BYTES`                         | 1 MiB body limit                      |
