import { Link } from 'jango-web/router';
import type { Props } from 'jango-web';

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
  children: Props['children'];
  class?: string;
  target?: string;
  'aria-label'?: string;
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
