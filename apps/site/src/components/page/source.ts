// Real source files from the packages, read at build time so the page never drifts from the code.
// Only used in .astro frontmatter: the extra grammars never reach the browser.
import Prism from 'prismjs';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-tsx';

const files = import.meta.glob<string>(
  [
    '../../../../../packages/react/src/**/*.{ts,tsx}',
    '!**/*.test.*',
    '../../../../../packages/web/src/**/*.css',
  ],
  { query: '?raw', import: 'default', eager: true },
);

export interface SourceFile {
  /** Where the file goes in the reader's project. */
  path: string;
  code: string;
  html: string;
  lines: number;
}

const grammar = (path: string) =>
  path.endsWith('.tsx')
    ? (['tsx', Prism.languages.tsx!] as const)
    : path.endsWith('.ts')
      ? (['typescript', Prism.languages.typescript!] as const)
      : (['css', Prism.languages.css!] as const);

/** The anchor id of a file's block on the page. */
export const fileId = (file: SourceFile) =>
  `file-${file.path.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;

/**
 * Loads a file by its path inside the monorepo (for example `packages/react/src/Button/Button.tsx`)
 * and labels it with the path the reader should save it under.
 */
export function source(repoPath: string, path: string): SourceFile {
  const key = Object.keys(files).find((k) => k.endsWith(`/${repoPath}`));
  if (!key) throw new Error(`Source file not found: ${repoPath}`);
  const code = files[key]!.trimEnd();
  const [name, lang] = grammar(repoPath);
  return { path, code, html: Prism.highlight(code, lang, name), lines: code.split('\n').length };
}
