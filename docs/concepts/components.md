# Components

Components are functions that receive props and return what to render.

## Function components

A plain function works:

```tsx
export default function Greeting({ name }: { name: string }) {
  return <p>Hello, {name}!</p>;
}
```

## The `component()` wrapper

`component()` is optional. It marks a function as a Jango component and keeps a display name for diagnostics:

```tsx
import { component } from 'jango-web';

export default component(
  function Counter() {
    // ...
  },
  { name: 'Counter' },
);
```

You do not need `component()` for composition, props, children, reactivity or hydration: plain functions behave identically.

## Props

Props are a plain object. Components that render children read `props.children`:

```tsx
import { component, type Props } from 'jango-web';

export default component(function Card({ children }: Props) {
  return <div class="card">{children}</div>;
});
```

## Composition

Components can render other components, fragments, arrays and text:

```tsx
function Page() {
  return (
    <main>
      <Header />
      <Content items={[1, 2].map((n) => <Item key={n} value={n} />)} />
    </main>
  );
}
```

## Rules of reactive components

Reactive cells (`state()`, `memo()`, `computed()`) created at the **top level of a component body** are cached per component instance in call order, the same rules as hooks:

1. Create reactive cells unconditionally, in the same order every render.
2. Only create them inside the component body (or inside an `effect`), not inside conditionals or loops.

```tsx
export default function Settings() {
  const open = state(false); // cell 1; never put this inside an if
  const title = state(''); // cell 2
  // ...
}
```

Breaking the rules shuffles the cache and produces wrong values; Jango trims unused cells between renders, which surfaces such bugs quickly during development.

## Server / client contract

- Components may return a promise; the server awaits async components (see [SSR and hydration](./ssr-and-hydration.md)). `renderToString` remains synchronous and rejects async components.
- On the server, components render to HTML; `effect()` is a no-op and event handlers are ignored.
- In the browser, components hydrate onto the server HTML (see [SSR and hydration](./ssr-and-hydration.md)) and can create reactive state that drives DOM updates.

## The app layout

`src/app.tsx` is a component that wraps every page. It receives the route props plus the matched page as `children`:

```tsx
import { component, type Props } from 'jango-web';

export default component(function App({ children }: Props) {
  return (
    <div class="app">
      <nav>...</nav>
      <main>{children}</main>
    </div>
  );
});
```

## Context and lifecycle

Providers, `useContext`, `onMount`, `onUpdate`, `onCleanup`, error boundaries and head management are documented in [Context and lifecycle](./context-and-lifecycle.md).

## Page metadata

Pages may export a `metadata` object:

```tsx
export const metadata = {
  title: 'About', // document title (defaults to app.name)
  description: 'About us', // meta description
};
```
