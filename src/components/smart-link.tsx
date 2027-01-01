import { Link } from 'jango-web/router';
import type { Props, RenderResult } from 'jango-web';

type SmartLinkProps = {
  href: string;
  children: Props['children'];
  class?: string;
  target?: string;
  'aria-label'?: string;
  onClick?: (event: MouseEvent) => void;
  onMouseEnter?: (event: MouseEvent) => void;
  onMouseLeave?: (event: MouseEvent) => void;
  style?: Record<string, string | number>;
};

/**
 * Uses the Jango client-navigating `<Link>` for internal hrefs and a plain
 * `<a>` for external ones, so marketing CTAs keep working either way.
 */
export function SmartLink({ href, children, class: className, ...rest }: SmartLinkProps) {
  const internal = href.startsWith('/');
  if (internal) {
    return (
      <Link href={href} class={className} {...rest}>
        {children as RenderResult}
      </Link>
    );
  }
  return (
    <a href={href} class={className} {...rest}>
      {children}
    </a>
  );
}
