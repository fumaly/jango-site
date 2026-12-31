import { state } from 'jango-web';
import { tokenize } from '../../lib/highlight';

const FILES = ['App', 'Page', 'Loader'] as const;

type FileName = (typeof FILES)[number];

const CODE: Record<FileName, string> = {
  App: `import { component, type Props } from 'jango-web';
import './app.css';

export default component(function App({ children }: Props) {
  return (
    <div class="shell">
      <header>My app</header>
      <main>{children}</main>
    </div>
  );
});`,
  Page: `// src/pages/index.tsx
import { state } from 'jango-web';

export default function Home() {
  const count = state(0);
  return (
    <button onClick={() => count.value++}>
      Count: {count.value}
    </button>
  );
}`,
  Loader: `// src/pages/blog/[slug].tsx
import { useLoaderData } from 'jango-web/router';

export async function loader({ params }) {
  return getPost(params.slug);
}

export default function Post() {
  const post = useLoaderData();
  return <h1>{post.title}</h1>;
}`,
};

export function StaticCodeEditor() {
  const activeTab = state<FileName>('App');
  const copied = state(false);

  const copyCode = () => {
    navigator.clipboard?.writeText(CODE[activeTab.value]).then(() => {
      copied.value = true;
      setTimeout(() => {
        copied.value = false;
      }, 2000);
    });
  };

  const lines = tokenize(CODE[activeTab.value]);

  return (
    <div class="corner-frame relative w-full">
      <div class="border border-white/12 bg-[#08110d]">
        <div class="flex items-center border-b border-white/10 bg-[#0b1811]">
          <span class="hidden border-r border-white/10 px-4 py-4 font-mono text-[9px] uppercase tracking-[0.18em] text-white/35 sm:block">
            src
          </span>
          <div class="flex min-w-0 flex-1 items-center overflow-x-auto">
            {FILES.map((file) => (
              <button
                key={file}
                onClick={() => (activeTab.value = file)}
                class={`shrink-0 border-r border-white/10 px-3 py-4 font-mono text-[10px] tracking-[0.08em] transition-colors sm:px-4 ${
                  file === activeTab.value
                    ? 'bg-[var(--primary-color)] text-[var(--color-ink)]'
                    : 'text-white/35 hover:text-white/80'
                }`}
              >
                {`${file}.tsx`}
              </button>
            ))}
          </div>
          <button class="copy-btn m-2 shrink-0" onClick={copyCode}>
            {copied.value ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div class="relative flex overflow-hidden p-4 sm:p-6">
          <div class="mr-4 hidden w-5 shrink-0 select-none text-right font-mono text-[10px] leading-7 text-white/20 sm:block">
            {lines.map((_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>
          <pre class="m-0 min-w-0 flex-1 overflow-x-auto whitespace-pre font-mono text-[10.5px] font-light leading-7 sm:text-[12px]">
            {lines.map((tokens, li) => (
              <div key={li}>
                {tokens.map((t, ti) => (
                  <span key={ti} class={`tok-${t.kind}`}>
                    {t.text}
                  </span>
                ))}
                {tokens.length === 0 ? ' ' : ''}
              </div>
            ))}
          </pre>
        </div>

        <div class="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
          <span>TSX / jango-web</span>
          <span>read-only</span>
        </div>
      </div>
      <div class="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
        <span>Fig. 04 / component model</span>
        <span>UTF-8</span>
      </div>
    </div>
  );
}
