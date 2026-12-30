# API reference: components and VNodes

Import from `jango-web`:

```ts
import {
  component,
  createElement,
  h,
  Fragment,
  isValidElement,
  isJangoComponent,
  getComponentName,
} from 'jango-web';
```

## `component(fn, options?)`

Wraps a render function into a Jango component. Optional: plain functions work identically.

```ts
const Card = component(function Card({ children }: Props) {
  return <div class="card">{children}</div>;
}, { name: 'Card' });
```

- Returns a callable component with `displayName`.
- Throws `TypeError` for non-function input.

## `h(type, props?, ...children)` / `createElement(...)`

Create VNodes imperatively:

```ts
const el = h('div', { id: 'x' }, 'text', h('span'));
const page = h(Card, { title: 'Hi' }, h('p', null, 'body'));
```

- `type`: tag string, component function, or `Fragment`
- `props.key` and `props.children` are consumed by the runtime (children may also be passed as rest arguments)
- `ref` and `dangerouslySetInnerHTML` are ignored with a development warning

## `Fragment`

Symbol used for fragment nodes: `h(Fragment, null, ...)` or `<></>`.

## `isValidElement(value)`

True when the value is a Jango VNode.

## `isJangoComponent(value)` / `getComponentName(fn)`

Introspection helpers.

## Children semantics

- strings/numbers → text nodes
- arrays → flattened deeply
- `null`/`undefined`/booleans → nothing
- functions → nothing + development warning (you probably meant `<Component />`)

## Type reference

```ts
type Props = Record<string, unknown>;
type Key = string | number | null;
type RenderResult =
  VNode | string | number | boolean | null | undefined | ReadonlyArray<RenderResult>;
type ComponentFunction<P extends Props = Props> = (props: P) => RenderResult;

class VNode {
  readonly type: string | ComponentFunction | typeof Fragment | typeof Text;
  props: Props;
  readonly key: Key;
  children: VNode[]; // normalized
}
```
