import { onMount, state } from 'jango-web';
import Aurora from '../backgrounds/aurora';
import { LineWaves } from '../backgrounds/decor';
import NoiseOverlay from '../backgrounds/noise-overlay';
import { FlashlightText } from '../effects/effects';
import { SmartLink } from '../smart-link';

/**
 * Port of the marketing `Footer`. The newsletter panel of the original is
 * adapted honestly for Jango: instead of a mailing list there is a GitHub
 * "watch releases" call to action, keeping the same layout and visual weight.
 */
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
    <footer class={`sm:p-10 p-5 relative overflow-hidden ${className}`} id="footer">
      <div class="absolute inset-0 z-0 top-[30%] bottom-[-200px] left-0 right-0 pointer-events-none">
        <div class="bg-gradient-to-r from-[#ea2845] via-[#780f20] to-[#050303] absolute inset-0 z-0 top-0 bottom-0 left-0 right-0 overflow-hidden">
          <Aurora />
          <NoiseOverlay />
          <div class="bg-gradient-to-t from-transparent from-0% via-transparent via-60% to-[var(--color-bg)] to-100% absolute inset-0 z-0 t-0 b-0 r-0 l-0" />
        </div>
      </div>
      <div class="bg-[#0b0b0b] sm:rounded-[32px] rounded-[16px] border border-[#262626] relative overflow-hidden">
        <div class="noise" />
        <FlashlightText
          text={`$ npm create jango-app@latest<br />$ cd my-app && npm run dev`}
        />
        <div class="grid xl:grid-cols-[30%_70%] md:grid-cols-[50%_50%] grid-cols-1 relative z-10 border-t border-[#262626]">
          <section
            id="get-started"
            class="md:py-20 lg:py-30 sm:py-30 sm:px-20 md:px-8 lg:px-20 px-8 py-12 border-r border-[#262626] w-full flex flex-col relative md:align-self-center lg:align-self-start"
          >
            <div class="absolute inset-0 left-0 right-0 top-0 bottom-0 z-0 overflow-hidden md:rounded-bl-[32px]">
              <LineWaves speed={0.1} />
              <div class="absolute bg-gradient-to-tl from-transparent from-0% to-[#151515] to-50% top-0 left-0 right-0 bottom-0 pointer-events-none" />
            </div>
            <h4 class="text-xl font-semibold mb-4 z-10 relative">
              Start building in seconds
            </h4>
            <p class="text-sm opacity-70 mb-6 leading-6 max-w-xl font-mono font-light z-10 relative">
              Scaffold a project, run the dev server and ship a production
              build — all from one command. No configuration required.
            </p>
            <div class="flex flex-col sm:flex-row items-center gap-4 mt-2 relative z-10">
              <div
                class="flex items-center gap-3 px-5 py-6 rounded-[24px] bg-white/12 border border-white/12 w-full cursor-pointer"
                onClick={copyInstall}
              >
                <code class="font-mono text-xs sm:text-sm text-white/90 truncate">
                  {`$ ${installCommand}`}
                </code>
                <span class="ml-auto font-mono text-xs uppercase tracking-widest opacity-70 whitespace-nowrap">
                  {copied.value ? 'Copied!' : 'Copy'}
                </span>
              </div>
            </div>
          </section>
          <div class="sm:px-20 md:px-10 lg:px-20 px-8 flex flex-col justify-between sm:py-12 md:border-none border-t border-[#262626] py-8 px-8">
            <div class="grid xl:grid-cols-4 grid-cols-1 sm:grid-cols-2 gap-8 w-full max-w-4xl text-sm sm:pt-20 lg:pt-20 md:pt-10 sm:pb-30 pt-6 pb-6">
              <div>
                <span class="font-mono uppercase text-[#9B9A9A] text-xs mb-6 block">
                  Resources
                </span>
                <ul class="leading-9">
                  <li>
                    <SmartLink
                      href="/docs"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                    >
                      Documentation
                    </SmartLink>
                  </li>
                  <li>
                    <a
                      href="https://github.com/fumaly/jango/releases"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Releases
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/fumaly/jango/blob/main/CONTRIBUTING.md"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Contributing
                    </a>
                  </li>
                  <li>
                    <SmartLink
                      href="/docs/getting-started/migration"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                    >
                      Migration guide
                    </SmartLink>
                  </li>
                </ul>
              </div>
              <div>
                <span class="font-mono uppercase text-[#9B9A9A] text-xs mb-6 block">
                  Start
                </span>
                <ul class="leading-9">
                  <li>
                    <SmartLink
                      href="/templates"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                    >
                      Templates
                    </SmartLink>
                  </li>
                  <li>
                    <SmartLink
                      href="/examples"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                    >
                      Examples
                    </SmartLink>
                  </li>
                  <li>
                    <a
                      href="https://www.npmjs.com/package/jango-web"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                      target="_blank"
                      rel="noreferrer"
                    >
                      npm package
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <span class="font-mono uppercase text-[#9B9A9A] text-xs mb-6 block">
                  Socials
                </span>
                <ul class="leading-9">
                  <li>
                    <a
                      href="https://github.com/fumaly/jango"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Github
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/fumaly/jango/issues"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Issues
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/fumaly/jango/discussions"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Discussions
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <span class="font-mono uppercase text-[#9B9A9A] text-xs mb-6 block">
                  About
                </span>
                <ul class="leading-9">
                  <li>
                    <SmartLink
                      href="/docs/architecture"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                    >
                      Architecture
                    </SmartLink>
                  </li>
                  <li>
                    <SmartLink
                      href="/docs/development/benchmarks"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                    >
                      Benchmarks
                    </SmartLink>
                  </li>
                  <li>
                    <a
                      href="https://github.com/fumaly/jango/blob/main/LICENSE"
                      class="font-semibold hover:underline hover:underline-offset-4 hover:opacity-80"
                      target="_blank"
                      rel="noreferrer"
                    >
                      License
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            <div class="flex lg:flex-row flex-col items-center text-xs font-mono justify-between uppercase mt-10">
              <p class="text-[#9B9A9A] lg:text-left text-center">
                {'Released under the MIT License '}
                <span class="mx-3 xl:inline block xl:opacity-100 opacity-0">
                  /
                </span>
                {`Copyright © 2026 - ${year} `}
                <a
                  href="https://github.com/fumaly"
                  target="_blank"
                  class="underline text-white hover:opacity-80"
                  rel="noreferrer"
                >
                  fumaly
                </a>
              </p>
              <p class="text-[#9B9A9A] lg:mt-0 mt-4 text-center lg:text-left">
                {'Built with '}
                <a
                  href="https://github.com/fumaly/jango"
                  target="_blank"
                  class="underline text-white hover:opacity-80"
                  rel="noreferrer"
                >
                  Jango
                </a>
                {' '}
                <span class="mx-3 xl:inline block xl:opacity-100 opacity-0">
                  /
                </span>
                {'Site design adapted from '}
                <a
                  href="https://nestjs.com"
                  target="_blank"
                  class="underline text-white hover:opacity-80"
                  rel="noreferrer"
                >
                  NestJS
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
