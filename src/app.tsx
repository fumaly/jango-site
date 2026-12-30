import { component, useHead, type Props } from 'jango-web';
import './lib/anim';
import './styles/generated.css';

/**
 * The app shell wraps every page. Fonts and global styles are attached to the
 * document head here so all routes share them.
 */
export default component(function App({ children }: Props) {
  useHead({
    link: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossorigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&display=swap',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@200..800&display=swap',
      },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    ],
    meta: [
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
    ],
  });

  return <div class="w-full overflow-x-clip">{children}</div>;
});
