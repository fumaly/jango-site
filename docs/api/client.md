# API reference: client (`jango-web`)

```ts
import { mount, render, hydrate, unmount } from 'jango-web';
```

## `mount(app, container): MountHandle`

Renders a component or VNode into a container, replacing its existing content:

```ts
const handle = mount(App, document.getElementById('app')!);
```

Returns `{ unmount() }`. Accepts a component function, a VNode, or any render result (strings/numbers become text, arrays become fragments).

## `render(input, container)`

Alias of `mount` for VNode-level rendering.

## `hydrate(app, container): MountHandle`

Attaches to existing server-rendered HTML (see [SSR and hydration](../concepts/ssr-and-hydration.md)). Requirements and behavior:

- The container must contain the server markup (an empty container falls back to `mount`).
- Event listeners and reactive effects attach to the existing DOM nodes: nodes are preserved, not re-created.
- Mismatched subtrees are replaced by client-rendered fallbacks (development warning included).
- Unconsumed server nodes are removed with a warning.

## `unmount(container): boolean`

Unmounts the app rendered into a container, removing DOM nodes and running component cleanups. Returns whether an app was mounted.

## Notes

- `mount`/`hydrate`/`render`/`unmount` require a browser DOM and throw a clear error on the server.
- Reactive cells created in component bodies are per-instance; unmounting disposes all effects and cleanups.
