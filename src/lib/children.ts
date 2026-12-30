/**
 * Jango normalizes component children into VNodes. This helper extracts the
 * plain text of a children value, whether it arrives as a raw string, a text
 * VNode, an array of either, or an element VNode wrapping text children.
 */
export function childrenToText(input: unknown): string {
  if (input === null || input === undefined || typeof input === 'boolean') {
    return '';
  }
  if (typeof input === 'string' || typeof input === 'number') {
    return String(input);
  }
  if (Array.isArray(input)) {
    return input.map(childrenToText).join('');
  }
  if (typeof input === 'object') {
    const node = input as {
      props?: { nodeValue?: unknown; children?: unknown };
    };
    const props = node.props ?? {};
    if (typeof props.nodeValue === 'string') {
      return props.nodeValue;
    }
    return childrenToText(props.children);
  }
  return '';
}
