import { onMount, state } from 'jango-web';
import { tokenize } from '../../lib/highlight';

/**
 * Port of the marketing `StaticCodeEditor`, showing real Jango code in the
 * tabs. The syntax highlighting renders token spans
 * instead of setting innerHTML, which keeps the sample honest under Jango's
 * no-raw-HTML rules.
 */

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

  onMount(() => {});

  const code = CODE[activeTab.value];
  const lines = tokenize(code);

  return (
    <div class="border-16 border-[rgba(255,255,255,0.15)] rounded-[24px] w-full xl:w-[65vw] relative">
      <div class="outer-border" />
      <div class="absolute w-full h-full flex justify-center items-center">
        <div
          class="absolute w-[40%] h-[25%] rotate-320 bg-gradient-to-r from-[#dc1f3a] to-[#f4836e]
            left-0 top-[20%] scale-x-200 perspective-500 perspective-origin-top-left
            rounded-[24px] filter blur-2xl
            animate-blob"
        />
      </div>
      <div class="relative z-10 rounded-[6px] overflow-hidden">
        <div class="flex font-semibold bg-[#1A1A1A] border-b border-[rgba(255,255,255,0.1)] px-5 md:px-10 py-4 md:py-6">
          {FILES.map((file) => (
            <div
              key={file}
              onClick={() => (activeTab.value = file)}
              class={`px-4 py-1 cursor-pointer ${
                file === activeTab.value
                  ? 'text-white tab-active'
                  : 'text-[rgba(255,255,255,0.25)]'
              }`}
            >
              {`${file}.tsx`}
            </div>
          ))}
          <div class="ml-auto">
            <button class="copy-btn" onClick={copyCode}>
              {copied.value ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
        <div class="font-mono font-light flex bg-[#181818] py-12 md:py-18 pl-10 md:pl-18 text-sm md:text-base relative overflow-hidden">
          <div class="absolute top-[-25%] left-1/2 rounded-full transform -translate-x-1/2 w-[50%] h-[50%] opacity-5 bg-[radial-gradient(circle,_#fff,_transparent)] blur-lg" />
          <div class="text-right mr-2 select-none text-[#5A5A5A] w-[20px]">
            {lines.map((_, idx) => (
              <div key={idx} class="h-10 leading-10">
                {idx + 1}
              </div>
            ))}
          </div>
          <pre class="flex-1 outline-none whitespace-pre overflow-x-auto px-2 leading-10 pb-20 md:pb-40 m-0">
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
      </div>
      <div
        class="absolute bottom-0 left-[-21px] right-[-30px] bg-gradient-to-t from-[var(--color-bg)] to-transparent
        z-[10] w-[calc(100%+60px)] h-[180px] md:h-[300px] translate-y-7 pointer-events-none"
      />
      <div
        class="absolute right-[-100px] top-[-50px] bottom-[-500px] bg-gradient-to-l from-[var(--color-bg)] to-transparent
        z-[10] w-[300px] translate-y-7 pointer-events-none"
      />
    </div>
  );
}
