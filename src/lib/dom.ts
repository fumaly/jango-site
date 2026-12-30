/**
 * Small DOM helpers shared by the UI components.
 *
 * Jango does not expose refs (`ref` is intentionally ignored), so components
 * that need to touch the DOM find their own mount element through a unique
 * data attribute and `onMount`.
 */

let uidCounter = 0;

/** Returns a page-unique id, stable between server render and hydration. */
export function uid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

/**
 * Runs `fn(el)` once, the first time `el` enters the viewport.
 * Returns a disposer.
 */
export function onIntersectOnce(
  el: Element,
  fn: (el: HTMLElement) => void,
  options: IntersectionObserverInit = { threshold: 0.1 },
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    fn(el as HTMLElement);
    return () => {};
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        observer.disconnect();
        fn(el as HTMLElement);
        return;
      }
    }
  }, options);
  observer.observe(el);
  return () => observer.disconnect();
}

/** Runs `fn(visible)` while `el` enters/leaves the viewport. */
export function onIntersect(
  el: Element,
  fn: (visible: boolean) => void,
  options: IntersectionObserverInit = { threshold: 0.05 },
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    fn(true);
    return () => {};
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) fn(entry.isIntersecting);
  }, options);
  observer.observe(el);
  return () => observer.disconnect();
}

/** Splits a string into words and whitespace, preserving separators. */
export function splitWords(text: string): string[] {
  return text.split(/(\s+)/).filter((w) => w.length > 0);
}

/** Splits a string into individual characters (spaces preserved). */
export function splitChars(text: string): string[] {
  return Array.from(text);
}

export function debounce<T extends (...args: never[]) => void>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}
