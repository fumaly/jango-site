import { state, type RenderResult } from 'jango-web';
import { SmartLink } from '../components/smart-link';
import { tokenize, tokenizeShell } from './highlight';

/**
 * A dependency-free markdown renderer that outputs Jango VNodes. Jango has no
 * `dangerouslySetInnerHTML`, so the guide is parsed into elements — the same
 * pipeline the framework itself recommends for structured content.
 *
 * Supports the subset used by the Jango guide: headings, paragraphs, fenced
 * code, tables, ordered/unordered lists (two levels), blockquotes, rules and
 * inline code/bold/italic/links.
 */

export type Inline =
  | { t: 'text'; v: string }
  | { t: 'code'; v: string }
  | { t: 'strong'; v: Inline[] }
  | { t: 'em'; v: Inline[] }
  | { t: 'link'; v: Inline[]; href: string };

export type Block =
  | { t: 'heading'; level: number; inline: Inline[]; id: string }
  | { t: 'p'; inline: Inline[] }
  | { t: 'code'; lang: string; code: string }
  | { t: 'quote'; blocks: Block[] }
  | { t: 'list'; ordered: boolean; items: ListItem[] }
  | { t: 'table'; head: Inline[][]; rows: Inline[][][] }
  | { t: 'hr' };

export interface ListItem {
  blocks: Block[];
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/* ------------------------------ inline ------------------------------ */

function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let i = 0;
  let buf = '';

  const flush = () => {
    if (buf) {
      out.push({ t: 'text', v: buf });
      buf = '';
    }
  };

  while (i < src.length) {
    const rest = src.slice(i);
    if (rest.startsWith('`')) {
      const end = src.indexOf('`', i + 1);
      if (end !== -1) {
        flush();
        out.push({ t: 'code', v: src.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    if (rest.startsWith('**')) {
      const end = src.indexOf('**', i + 2);
      if (end !== -1) {
        flush();
        out.push({ t: 'strong', v: parseInline(src.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    if (src[i] === '*' && src[i + 1] !== '*' && src[i + 1] !== ' ') {
      const end = src.indexOf('*', i + 1);
      if (end !== -1 && end > i + 1) {
        flush();
        out.push({ t: 'em', v: parseInline(src.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }
    if (src[i] === '[') {
      const close = src.indexOf(']', i);
      if (close !== -1 && src[close + 1] === '(') {
        const end = src.indexOf(')', close + 2);
        if (end !== -1) {
          flush();
          out.push({
            t: 'link',
            v: parseInline(src.slice(i + 1, close)),
            href: src.slice(close + 2, end),
          });
          i = end + 1;
          continue;
        }
      }
    }
    buf += src[i];
    i++;
  }
  flush();
  return out;
}

/* ------------------------------ blocks ------------------------------ */

interface RawItem {
  indent: number;
  text: string;
  ordered: boolean;
}

export function parseMarkdown(src: string): Block[] {
  const lines = src.split('\n');
  const blocks: Block[] = [];
  let i = 0;

  const headingAt = (line: string): number => {
    const m = /^(#{1,4})\s+(.*)$/.exec(line);
    return m ? m[1].length : 0;
  };

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i++;
      continue;
    }

    // Fenced code
    const fence = /^```\s*(\w*)\s*$/.exec(line);
    if (fence) {
      const lang = fence[1] || 'ts';
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        buf.push(lines[i]);
        i++;
      }
      i++; // closing fence
      blocks.push({ t: 'code', lang, code: buf.join('\n') });
      continue;
    }

    // Heading
    const level = headingAt(line);
    if (level) {
      const text = line.replace(/^#{1,4}\s+/, '');
      blocks.push({
        t: 'heading',
        level,
        inline: parseInline(text),
        id: slugifyHeading(text.replace(/[`*_]/g, '')),
      });
      i++;
      continue;
    }

    // Rule
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push({ t: 'hr' });
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('>')) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ t: 'quote', blocks: parseMarkdown(buf.join('\n')) });
      continue;
    }

    // Table
    if (line.trim().startsWith('|') && (lines[i + 1] ?? '').includes('---')) {
      const parseRow = (row: string): Inline[][] =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => parseInline(cell.trim()));
      const head = parseRow(line);
      i += 2;
      const rows: Inline[][][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ t: 'table', head, rows });
      continue;
    }

    // Lists (one nesting level, 2+ space indent)
    const bullet = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(line);
    if (bullet) {
      const raw: RawItem[] = [];
      while (i < lines.length) {
        const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i]);
        if (!m) {
          // Continuation lines extend the previous item's text
          if (raw.length > 0 && lines[i].trim() !== '' && !headingAt(lines[i])) {
            raw[raw.length - 1].text += ` ${lines[i].trim()}`;
            i++;
            continue;
          }
          break;
        }
        raw.push({
          indent: m[1].length,
          text: m[3],
          ordered: /\d+\./.test(m[2]),
        });
        i++;
      }
      blocks.push(buildList(raw, 0));
      continue;
    }

    // Paragraph
    const buf: string[] = [line];
    i++;
    while (i < lines.length) {
      const next = lines[i];
      if (
        next.trim() === '' ||
        headingAt(next) > 0 ||
        next.startsWith('```') ||
        next.startsWith('>') ||
        next.trim().startsWith('|') ||
        /^(\s*)([-*]|\d+\.)\s+/.test(next)
      ) {
        break;
      }
      buf.push(next);
      i++;
    }
    blocks.push({ t: 'p', inline: parseInline(buf.join('\n')) });
  }

  return blocks;
}

function buildList(raw: RawItem[], indent: number): Block {
  const ordered = raw[0]?.ordered ?? false;
  const items: ListItem[] = [];
  let idx = 0;
  while (idx < raw.length) {
    const item = raw[idx];
    const itemBlocks: Block[] = [{ t: 'p', inline: parseInline(item.text) }];
    // Gather children at a deeper indent
    const childStart = idx + 1;
    let childEnd = childStart;
    while (childEnd < raw.length && raw[childEnd].indent > indent) {
      childEnd++;
    }
    if (childEnd > childStart) {
      itemBlocks.push(buildList(raw.slice(childStart, childEnd), raw[childStart].indent));
    }
    items.push({ blocks: itemBlocks });
    idx = childEnd;
  }
  return { t: 'list', ordered, items };
}

/* ----------------------------- renderer ----------------------------- */

function renderInline(nodes: Inline[]): RenderResult[] {
  return nodes.map((n, key) => {
    switch (n.t) {
      case 'text':
        return n.v;
      case 'code':
        return <code key={key}>{n.v}</code>;
      case 'strong':
        return <strong key={key}>{renderInline(n.v)}</strong>;
      case 'em':
        return <em key={key}>{renderInline(n.v)}</em>;
      case 'link': {
        const external = /^https?:\/\//.test(n.href);
        return (
          <SmartLink key={key} href={n.href} {...(external ? { target: '_blank' } : {})}>
            {renderInline(n.v)}
          </SmartLink>
        );
      }
    }
  });
}

function renderBlocks(blocks: Block[]): unknown[] {
  return blocks.map((b, key) => {
    switch (b.t) {
      case 'heading': {
        const Tag = `h${b.level}` as 'h1';
        return (
          <Tag key={key} id={b.id}>
            {renderInline(b.inline)}
          </Tag>
        );
      }
      case 'p':
        return <p key={key}>{renderInline(b.inline)}</p>;
      case 'code':
        return <CodeBlock key={key} lang={b.lang} code={b.code} />;
      case 'quote':
        return <blockquote key={key}>{renderBlocks(b.blocks)}</blockquote>;
      case 'list': {
        const Tag = b.ordered ? 'ol' : 'ul';
        return (
          <Tag key={key}>
            {b.items.map((item, idx) => (
              <li key={idx}>{renderBlocks(item.blocks)}</li>
            ))}
          </Tag>
        );
      }
      case 'table':
        return (
          <table key={key} class="docs-table">
            <thead>
              <tr>
                {b.head.map((cell, ci) => (
                  <th key={ci}>{renderInline(cell)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>{renderInline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      case 'hr':
        return <hr key={key} />;
    }
  });
}

export function Markdown({ source }: { source: string }) {
  const blocks = parseMarkdown(source);
  return <div class="prose-jango">{renderBlocks(blocks)}</div>;
}

/* ----------------------------- code block --------------------------- */

const LANG_LABELS: Record<string, string> = {
  ts: 'typescript',
  tsx: 'tsx',
  js: 'javascript',
  mjs: 'javascript',
  json: 'json',
  sh: 'shell',
  bash: 'shell',
  shell: 'shell',
  css: 'css',
  html: 'html',
  txt: 'text',
  '': 'text',
};

export function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const copied = state(false);

  const copy = () => {
    navigator.clipboard?.writeText(code).then(() => {
      copied.value = true;
      setTimeout(() => {
        copied.value = false;
      }, 2000);
    });
  };

  const label = LANG_LABELS[lang] ?? lang;
  const isShell = lang === 'sh' || lang === 'bash' || lang === 'shell';
  const lines = isShell ? tokenizeShell(code) : tokenize(code);

  return (
    <div class="code-block">
      <div class="code-block-header">
        <span>{label}</span>
        <button class="copy-btn" onClick={copy}>
          {copied.value ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre>
        {lines.map((tokens, li) => (
          <div key={li} class="code-line">
            {tokens.map((t, ti) => (
              <span key={ti} class={`tok-${t.kind}`}>
                {t.text}
              </span>
            ))}
          </div>
        ))}
      </pre>
    </div>
  );
}
