import { Link } from 'jango-web/router';
import type { RenderResult } from 'jango-web';

/**
 * Uses the Jango client-navigating `<Link>` for internal hrefs and a plain
 * `<a>` for external ones, so marketing CTAs keep working either way.
 */
export function SmartLink({
  href,
  children,
  class: className,
  ...rest
}: {
  href: string;
  children: RenderResult;
  class?: string;
  target?: string;
  'aria-label'?: string;
  style?: Record<string, string>;
  onClick?: (event: MouseEvent) => void;
  onMouseEnter?: (event: MouseEvent) => void;
  onMouseLeave?: (event: MouseEvent) => void;
}) {
  const internal = href.startsWith('/');
  if (internal) {
    return (
      <Link href={href} class={className} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} class={className} {...rest}>
      {children}
    </a>
  );
}
