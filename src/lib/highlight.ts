/**
 * A tiny, dependency-free tokenizer for the code samples shown on the site
 * (TypeScript / TSX / shell / JSON). It is intentionally not a full parser:
 * it recognizes comments, strings, keywords, numbers, calls and punctuation,
 * which is exactly what the marketing code editors highlight.
 */

export type TokenKind =
  | 'kw'
  | 'str'
  | 'fn'
  | 'com'
  | 'num'
  | 'type'
  | 'punc'
  | 'plain';

export interface Token {
  kind: TokenKind;
  text: string;
}

const KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'default',
  'async',
  'await',
  'function',
  'const',
  'let',
  'var',
  'return',
  'if',
  'else',
  'for',
  'while',
  'new',
  'class',
  'extends',
  'type',
  'interface',
  'typeof',
  'as',
  'of',
  'in',
  'throw',
  'try',
  'catch',
  'finally',
  'switch',
  'case',
  'break',
  'continue',
  'true',
  'false',
  'null',
  'undefined',
  'this',
  'super',
  'static',
  'get',
  'set',
  'satisfies',
  'keyof',
]);

const TYPES = new Set([
  'string',
  'number',
  'boolean',
  'void',
  'any',
  'unknown',
  'never',
  'object',
  'Promise',
  'Response',
  'Request',
  'FormData',
  'Record',
  'Array',
]);

export function tokenize(code: string): Token[][] {
  // Returns tokens per line so renderers can attach line numbers.
  const lines: Token[][] = [];
  const line: Token[] = [];
  const push = (kind: TokenKind, text: string) => {
    if (text.length > 0) line.push({ kind, text });
  };
  const endLine = () => {
    lines.push(line.splice(0));
  };

  let i = 0;
  let inTemplate = false;
  while (i < code.length) {
    const ch = code[i];
    const rest = code.slice(i);

    // Line comment
    if (rest.startsWith('//')) {
      const end = code.indexOf('\n', i);
      const stop = end === -1 ? code.length : end;
      push('com', code.slice(i, stop));
      i = stop;
      continue;
    }
    // Block comment (single-line handling is enough for marketing snippets)
    if (rest.startsWith('/*')) {
      const end = code.indexOf('*/', i + 2);
      const stop = end === -1 ? code.length : end + 2;
      const chunk = code.slice(i, stop);
      const parts = chunk.split('\n');
      parts.forEach((p, idx) => {
        push('com', p);
        if (idx < parts.length - 1) endLine();
      });
      i = stop;
      continue;
    }
    // Strings
    if (ch === "'" || ch === '"' || (ch === '`' && !inTemplate)) {
      const quote = ch;
      let j = i + 1;
      while (j < code.length && code[j] !== quote) {
        if (code[j] === '\\') j++;
        if (code[j] === '\n') break;
        j++;
      }
      push('str', code.slice(i, Math.min(j + 1, code.length)));
      i = j + 1;
      continue;
    }
    // Numbers
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < code.length && /[0-9._]/.test(code[j])) j++;
      push('num', code.slice(i, j));
      i = j;
      continue;
    }
    // Words
    if (/[A-Za-z_$@]/.test(ch)) {
      let j = i;
      while (j < code.length && /[A-Za-z0-9_$@.]/.test(code[j])) j++;
      const word = code.slice(i, j);
      const isCall = code[j] === '(';
      if (KEYWORDS.has(word)) push('kw', word);
      else if (TYPES.has(word)) push('type', word);
      else if (isCall) push('fn', word);
      else push('plain', word);
      i = j;
      continue;
    }
    // Newlines
    if (ch === '\n') {
      endLine();
      i++;
      continue;
    }
    // Punctuation & whitespace
    if (/[{}()[\];:,.<>=+\-*/!?&|]/.test(ch)) {
      push('punc', ch);
      i++;
      continue;
    }
    push('plain', ch);
    i++;
  }
  endLine();
  return lines;
}

/** Highlights shell sessions (`$ command`, output lines). */
export function tokenizeShell(code: string): Token[][] {
  return code.split('\n').map((line) => {
    if (line.trim().startsWith('$') || line.trim().startsWith('#')) {
      return [
        { kind: 'punc', text: line.trim().slice(0, 1) },
        { kind: 'fn', text: line.trim().slice(1) },
      ];
    }
    return [{ kind: 'plain', text: line }];
  });
}
