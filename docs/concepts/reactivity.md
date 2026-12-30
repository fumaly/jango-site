# Reactivity

Jango ships its own dependency-tracking reactive system. It is small, understandable and independently testable.

## `state(initial)`

A reactive value. Read and write it through `.value`:

```tsx
import { state } from 'jango-web';

const count = state(0);
count.value++; // count.value === 1
```

Reading a state value inside a component subscribes that component; writing it re-renders the component and patches the DOM.

```tsx
export default function Counter() {
  const count = state(0);

  return <button onClick={() => count.value++}>Count: {count.value}</button>;
}
```

State created at the top level of a component is cached per instance (call order, like hooks), so values survive re-renders of the same component.

## `effect(fn)`

Runs `fn` immediately, tracks every reactive value read during the run, and re-runs when any of them change. Multiple writes in the same tick are batched into one re-run.

```ts
const name = state('jango');
const handle = effect(() => {
  console.log(name.value);
}); // logs 'jango'
name.value = 'world'; // logs 'world' (after a microtask)
handle.dispose(); // stops future runs
```

Inside a component, effects are owned by the component and disposed when it unmounts. Effects created during a render are re-created on each re-render (like render effects), so subscriptions never go stale.

Effects that write to state they also read are guarded: after 1,000 updates in a single batch the scheduler reports an effect cycle instead of looping forever.

## `signal(initial)`

`signal()` is an alias of `state()` and returns the same `{ value }` handle:

```ts
import { signal } from 'jango-web';
const selected = signal<string | null>(null);
selected.value = 'inbox';
```

## `batch(fn)`

Defers effect notifications until `fn` finishes. Reads inside the batch see new values immediately; subscribers run once afterward:

```ts
import { batch, effect } from 'jango-web';
batch(() => {
  first.value = 1;
  second.value = 2;
});
```

## `untrack(fn)`

Reads reactive values without subscribing the running effect:

```ts
const doubled = effect(() => {
  console.log(
    count.value,
    untrack(() => other.value),
  );
});
```

## `memo(fn)`

A lazy, cached derivation. Recomputes on the first read after a dependency changed:

```ts
const count = state(2);
const doubled = memo(() => count.value * 2);
doubled.value; // 2, computed now
doubled.value; // cached
count.value = 5;
doubled.value; // 10, recomputed on read
```

## `computed(fn)`

An eager derivation kept up to date by an internal effect:

```ts
const count = state(2);
const doubled = computed(() => count.value * 10);
doubled.value; // 20
count.value = 3;
await Promise.resolve();
doubled.value; // 30
```

`computed` exposes `dispose()` to stop updating.

## `cleanup(fn)`

Registers a callback on the currently running effect (or component render). It runs before the effect re-runs and when the effect is disposed:

```ts
const seconds = state(0);
effect(() => {
  const id = setInterval(() => seconds.value++, 1000);
  cleanup(() => clearInterval(id));
});
```

Calling `cleanup()` outside an effect or component render is a no-op (with a development warning).

## Batching and predictability

- Writes take effect immediately for reads (`state.value` always returns the newest value).
- Effect re-runs are coalesced into microtask batches, so multiple writes cause one update.
- Same-value writes (`Object.is`) do not trigger updates.
- `flushEffects()` (exported for tests and tooling) processes pending runs synchronously.

## Ownership and cleanup

- Effects created during a component render are owned by that component and disposed on unmount or when the render effect re-runs.
- `cleanup()` registers teardown for the current effect; `onCleanup()`/`onUnmount()` do the same from component code.
- Dependency sets are cleaned before each re-run, so values that are no longer read stop triggering the effect.
- Recursive effects that update their own dependencies are stopped after 1,000 iterations in one batch and report an effect-cycle error instead of hanging.
- `computed()` values invalidate when any dependency changes; reading a stale computed recomputes it once.
- Reactive updates patch only affected DOM nodes; they do not replace the component's subtree.

## What to avoid

- Creating `state`/`memo`/`computed` inside conditionals or loops (call-order cache).
- Reading and writing the same state in one effect without an exit condition (use `batch()` or `untrack()`).
