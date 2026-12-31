import { state } from 'jango-web';
import { PrimaryButton, TransparentButton } from '../buttons/buttons';
import { SmartLink } from '../smart-link';

const COLUMNS = [
  {
    label: 'Resources',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Releases', href: 'https://github.com/fumaly/jango/releases' },
      { label: 'Contributing', href: 'https://github.com/fumaly/jango/blob/main/CONTRIBUTING.md' },
      { label: 'Migration guide', href: '/docs/getting-started/migration' },
    ],
  },
  {
    label: 'Start',
    links: [
      { label: 'Templates', href: '/templates' },
      { label: 'Examples', href: '/examples' },
      { label: 'npm package', href: 'https://www.npmjs.com/package/jango-web' },
    ],
  },
  {
    label: 'Socials',
    links: [
      { label: 'GitHub', href: 'https://github.com/fumaly/jango' },
      { label: 'Issues', href: 'https://github.com/fumaly/jango/issues' },
      { label: 'Discussions', href: 'https://github.com/fumaly/jango/discussions' },
    ],
  },
  {
    label: 'About',
    links: [
      { label: 'Architecture', href: '/docs/architecture' },
      { label: 'Benchmarks', href: '/docs/development/benchmarks' },
      { label: 'License', href: 'https://github.com/fumaly/jango/blob/main/LICENSE' },
    ],
  },
];

export function Footer({ className = '' }: { className?: string }) {
  const copied = state(false);
  const year = new Date().getFullYear();
  const installCommand = 'npm create jango-app@latest';

  const copyInstall = () => {
    navigator.clipboard?.writeText(installCommand).then(() => {
      copied.value = true;
      setTimeout(() => {
        copied.value = false;
      }, 2000);
    });
  };

  return (
    <footer class={`px-4 pb-8 sm:px-8 ${className}`} id="footer">
      <div class="mx-auto max-w-[1440px] border border-white/12 bg-[var(--color-surface)]">
        <div class="grid lg:grid-cols-[1.05fr_0.95fr]">
          <section
            id="get-started"
            class="relative overflow-hidden border-b border-white/10 p-7 sm:p-10 lg:border-b-0 lg:border-r lg:p-14"
          >
            <div class="blueprint-grid pointer-events-none absolute inset-0 opacity-60" />
            <div class="relative z-10">
              <div class="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-muted)]">
                <span class="text-[var(--primary-color)]">[ 00 ]</span>
                <span>Get started / zero config</span>
              </div>
              <h2 class="mt-7 max-w-lg font-display text-4xl font-medium leading-[0.98] tracking-[-0.05em] sm:text-5xl">
                Build something small. Ship something real.
              </h2>
              <p class="mt-5 max-w-md font-mono text-[11px] font-light leading-6 text-[var(--color-muted)]">
                One command. One package. A production build and a dev server
                that understand the same source tree.
              </p>

              <button
                type="button"
                class="group mt-8 flex w-full items-center gap-3 border border-white/15 bg-[var(--color-bg)] px-4 py-4 text-left transition-colors hover:border-[var(--primary-color)] sm:px-5"
                onClick={copyInstall}
              >
                <span class="font-mono text-sm text-[var(--primary-color)]">$</span>
                <code class="min-w-0 flex-1 break-all font-mono text-[11px] text-white/80 sm:text-xs">
                  {installCommand}
                </code>
                <span class="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35 transition-colors group-hover:text-[var(--primary-color)]">
                  {copied.value ? 'Copied' : 'Copy'}
                </span>
              </button>

              <div class="mt-6 flex flex-wrap gap-3">
                <PrimaryButton href="/docs" size="small">Read the docs</PrimaryButton>
                <TransparentButton href="https://github.com/fumaly/jango" target="_blank" size="small">
                  GitHub
                </TransparentButton>
              </div>
            </div>
          </section>

          <nav class="grid grid-cols-2 gap-x-6 gap-y-10 p-7 sm:grid-cols-4 sm:p-10 lg:p-12">
            {COLUMNS.map((column) => (
              <div key={column.label}>
                <span class="mb-5 block border-b border-white/10 pb-3 font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
                  {column.label}
                </span>
                <ul class="space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith('/') ? (
                        <SmartLink
                          href={link.href}
                          class="font-mono text-[11px] text-white/65 transition-colors hover:text-[var(--primary-color)]"
                        >
                          {link.label}
                        </SmartLink>
                      ) : (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          class="font-mono text-[11px] text-white/65 transition-colors hover:text-[var(--primary-color)]"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div class="flex flex-col gap-3 border-t border-white/10 px-7 py-5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/30 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <p>
            Released under MIT / Copyright &copy; {year}{' '}
            <a
              href="https://github.com/fumaly"
              target="_blank"
              rel="noreferrer"
              class="text-white/60 transition-colors hover:text-[var(--primary-color)]"
            >
              fumaly
            </a>
          </p>
          <p class="flex items-center gap-2">
            <span class="inline-block h-1.5 w-1.5 bg-[var(--primary-color)]" />
            Built with Jango
          </p>
        </div>
      </div>
    </footer>
  );
}
