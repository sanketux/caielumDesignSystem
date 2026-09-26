import Prism from 'prismjs';
import 'prismjs/components/prism-jsx';

export type Lang = 'react' | 'html' | 'js';

const grammar = (lang: Lang) =>
  lang === 'react'
    ? Prism.languages.jsx!
    : lang === 'js'
      ? Prism.languages.javascript!
      : Prism.languages.markup!;

/** Returns highlighted HTML for a code sample. Safe to use at build time and in the browser. */
export function highlight(code: string, lang: Lang): string {
  return Prism.highlight(
    code,
    grammar(lang),
    lang === 'react' ? 'jsx' : lang === 'js' ? 'javascript' : 'markup',
  );
}
