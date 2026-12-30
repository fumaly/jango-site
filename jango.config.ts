import { defineConfig } from 'jango-web';

export default defineConfig({
  app: {
    name: 'Jango: The only web development framework you need',
    description:
      'Jango is a full-stack JavaScript web framework: JSX components, fine-grained reactivity, file-based routing, SSR, hydration, API routes and a production build system — in one self-contained runtime.',
  },
  dev: { port: 3000 },
  server: { port: 3000 },
});
