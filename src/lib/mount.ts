import { onCleanup, onMount, onUpdate, state, untrack } from 'jango-web';

/**
 * Mount-once setup with unmount-only teardown.
 *
 * Jango's lifecycle is effect-shaped: `onCleanup()` registered during a
 * component render runs both when the component unmounts *and* before every
 * re-render (the render effect re-runs and drains its cleanups), while
 * `onMount()` runs only once per instance. A teardown registered naively
 * would therefore be executed on the first re-render and never re-armed.
 *
 * This helper delays teardown by a tick: if the component re-renders,
 * `onUpdate()` cancels it; if it truly unmounts, nothing cancels it. The
 * teardown handle lives in a reactive cell (cells created in a component
 * body are cached per instance, so it survives re-renders) and every read
 * and write is untracked — the cells are private plumbing, and subscribing a
 * render effect to them would create a write/read cycle.
 *
 *   useMountEffect(() => {
 *     const stop = observe(el, fn);
 *     return stop;
 *   });
 */
export function useMountEffect(setup: () => void | (() => void)) {
  const teardownCell = state<(() => void) | null>(null);
  const cancelCell = state<(() => void) | null>(null);

  onMount(() => {
    const teardown = setup();
    untrack(() => {
      teardownCell.value = typeof teardown === 'function' ? teardown : null;
    });
  });

  onCleanup(() => {
    const teardown = untrack(() => teardownCell.value);
    if (typeof teardown !== 'function') return;
    const timer = setTimeout(teardown, 0);
    untrack(() => {
      cancelCell.value = () => clearTimeout(timer);
    });
  });

  onUpdate(() => {
    const cancel = untrack(() => cancelCell.value);
    if (cancel) {
      cancel();
      untrack(() => {
        cancelCell.value = null;
      });
    }
  });
}
