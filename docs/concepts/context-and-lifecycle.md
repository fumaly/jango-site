# Context and lifecycle

## Context

`createContext(defaultValue)` returns an object with a `Provider` component. `useContext(context)` reads the nearest provided value during render.

```tsx
import { createContext, useContext } from 'jango-web';

const ThemeContext = createContext<'light' | 'dark'>('light');

function Button() {
  const theme = useContext(ThemeContext);
  return <button class={theme}>Save</button>;
}

export default function App() {
  return (
    <ThemeContext.Provider value="dark">
      <Button />
    </ThemeContext.Provider>
  );
}
```

Providers work identically during SSR, hydration and client rendering. When a provider's `value` changes, its subtree is re-created so every consumer sees the new value. Keep provider values stable where possible to avoid unnecessary subtree replacement.

Context is the supported mechanism for route data (`useLoaderData`), params (`useParams`), navigation state and form state.

## Lifecycle

```tsx
import { onCleanup, onMount, onUpdate } from 'jango-web';

export default function Clock() {
  onMount(() => console.log('mounted'));
  onUpdate(() => console.log('re-rendered'));
  onCleanup(() => console.log('will unmount or re-run'));
  return <time>{new Date().toISOString()}</time>;
}
```

- `onMount(fn)` runs once after the component's DOM is inserted. It is skipped during SSR.
- `onUpdate(fn)` runs after every re-render except the first.
- `onCleanup(fn)` / `onUnmount(fn)` run before the enclosing effect re-runs and when the component unmounts.
- `cleanup(fn)` is the effect-level primitive; `onCleanup()` is its component-friendly alias.

Lifecycle callbacks are owned by the component instance. Unmounting a component disposes its effects, runs cleanup callbacks and removes event listeners attached by the renderer.

## Error boundaries

```tsx
import { ErrorBoundary } from 'jango-web';

<ErrorBoundary
  fallback={(error, reset) => (
    <div role="alert">
      <p>{String(error)}</p>
      <button onClick={reset}>Try again</button>
    </div>
  )}
>
  <RiskyWidget />
</ErrorBoundary>;
```

`ErrorBoundary` catches render errors from its children on the client and renders its fallback on the server. Errors thrown in event handlers are not caught by boundaries; handle them at the call site.

## Head management

```tsx
import { useHead } from 'jango-web';

useHead({
  title: 'Dashboard - Jango',
  meta: [{ name: 'description', content: 'Your dashboard' }],
  link: [{ rel: 'canonical', href: 'https://example.com/dashboard' }],
});
```

During SSR, head values are collected into the document. On client navigation, Jango applies the new title and meta tags. Pages may also export `metadata = { title, description }`.

## Related

- [Components](./components.md)
- [Reactivity](./reactivity.md)
- [Error handling](./error-handling.md)
