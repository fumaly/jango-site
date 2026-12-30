# API reference: reactivity

Import from `jango-web`:

```ts
import { state, effect, memo, computed, cleanup, flushEffects } from 'jango-web';
```

## `state(initial): State<T>`

```ts
interface State<T> {
  get value(): T;
  set value(next: T);
}
```

Reactive value. Component bodies get per-instance caching (call order, hooks rules). Writes use `Object.is` semantics, so same-value writes are ignored.

## `effect(fn, options?): EffectHandle`

```ts
type EffectFn = () => void | (() => void);
interface EffectHandle {
  dispose(): void;
}
```

Runs `fn` immediately, tracks reactive reads, and re-runs (batched, microtask-coalesced) when they change. A returned function is registered as a cleanup. Effects created inside a component are owned by it and disposed on unmount.

Cycles are guarded: after 1,000 runs in one batch the scheduler logs an effect cycle error instead of looping.

## `memo(fn): Memo<T>`

Lazy cached derivation; recomputes on the first read after a dependency change. Render-scoped when created in a component body.

## `computed(fn, options?): Computed<T>`

Eager derivation kept current by an internal effect. Exposes `dispose()`.

## `cleanup(fn)`

Registers `fn` on the running effect or component render; runs before the next run and on disposal. No-op (with a dev warning) outside an effect.

## `flushEffects()`

Synchronously processes pending scheduled effects. Useful for tests and deterministic tooling.

## Notes

- On the server, `effect()` is a no-op (top-level SSR renders don't schedule work).
- SSR mode is toggled internally by `renderToString`.
