# SSR and hydration

Jango renders pages on the server and hydrates them in the browser.

## The pipeline

1. A request for a page route arrives at the dev or production server.
2. Middleware runs, route loaders resolve layout and page data, and redirects are followed.
3. The route tree (app wrapper, layouts, page) renders to HTML with `renderPageToString`, which awaits async components and collects `useHead()` values.
4. The document wraps the output in `<div id="jango-app">`, injects head metadata, CSS links, a CSRF token and a module script for the page's client entry.
5. The initial payload (route, params, query, status, loader data, action data, metadata) is serialized into `window.__JANGO_DATA__` and `window.__JANGO_ROUTE__`.
6. In the browser, the page entry creates the router with that initial state and calls `hydrate(createElement(RouterRoot, { router }), root)`.

```text
server HTML:  <div id="jango-app"><button id="count">clicks: 1</button></div>
              + serialized loader data
              + <script type="module" src="/chunks/page-index-HASH.js">
browser:      hydrate(...) attaches listeners and reactive effects to the same nodes
```

## Server rendering APIs

```ts
import { renderToString, renderPageToString, renderToStream } from 'jango-web/server';
```

- `renderToString(vnode)`: synchronous, escaped HTML. Components must return synchronously.
- `renderPageToString(vnode, { head })`: awaits async components, returns `{ html, head }` with head values collected from `useHead()`.
- `renderToStream(vnode)`: returns a `ReadableStream<Uint8Array>` of the application body.

`renderToString` disables effects, so reactive reads always produce the current value. Output is deterministic for the same tree and values.

## Escaping and safety

- All text is escaped; attribute values are quoted and escaped.
- Event handlers are never serialized into HTML.
- `javascript:` and `vbscript:` URLs are blocked; `data:` URLs are allowlisted for images and fonts only.
- `dangerouslySetInnerHTML` is not supported: there is no raw HTML injection channel.
- Server action implementations never enter the browser bundle; only generated stubs are shipped.

## Hydration

Hydration keeps the server's DOM nodes and attaches event listeners and reactive effects:

- Route data is transferred, so components render the same markup on the client.
- Components re-create local reactive cells from their initial values, as usual.
- Attribute values are aligned with the client VNodes.
- When a node does not match the client VNode, that subtree is replaced by a client-rendered version and a development warning is printed. Unconsumed server nodes are removed with a warning.
- Fragments, nested components, context providers, form controls and async-component ranges are supported.
- `hydrate()` runs after the initial HTML has been parsed; scripts are `type="module"` and deferred.

## Async components and streaming

A component may return a promise. During `renderPageToString` the server awaits it. During streaming the async result is emitted as a chunk between `<!--jango-async-->` and `<!--jango-async-end-->` markers.

Compatibility contract for streaming:

- The stream contains the application body only, not the full document.
- `useHead()` values are not available while streaming; render the document shell yourself.
- `hydrate()` runs on the fully received DOM. There is **no progressive hydration** of streamed subtrees.
- Streaming improves time to first byte for slow async components; it does not change hydration semantics.

## Client-side rendering without SSR

The client API is available directly:

```ts
import { mount, unmount } from 'jango-web';

const handle = mount(App, document.getElementById('app')!);
// later
unmount(document.getElementById('app')!);
```

`render(vnode, container)` is an alias for VNode input. `hydrate(App, container)` attaches to server markup.

## Related

- [Data loading](./data-loading.md)
- [Routing](./routing.md)
- [Server actions](./server-actions.md)
