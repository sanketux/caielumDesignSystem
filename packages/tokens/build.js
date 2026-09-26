// Builds every token output from src/*.tokens.json.
// Outputs are generated: change the source files, never dist/.
import { basename } from 'node:path';
import StyleDictionary from 'style-dictionary';
import { fileHeader, formattedVariables } from 'style-dictionary/utils';

const PREFIX = 'cai';
const MODES_KEY = 'com.caielum.modes';
const GRADIENT_KEY = 'com.caielum.gradient';
const REF = /\{([^}]+)\}/g;

const isComposite = (token) => ['typography'].includes(token.$type);

// Only emit var() references for tokens that are a plain alias, so composite
// values (shadows, gradients) are always written out in full.
const isPlainAlias = (token) =>
  typeof token.original.$value === 'string' && /^\{[^}]+\}$/.test(token.original.$value);

const cssVarFor = (dictionary) => {
  const names = new Map(dictionary.allTokens.map((t) => [t.path.join('.'), t.name]));
  return (ref) => {
    const name = names.get(ref);
    if (!name) throw new Error(`Unresolved token reference {${ref}}`);
    return `var(--${name})`;
  };
};

const toCss = (value, cssVar) =>
  typeof value === 'string' ? value.replace(REF, (_, ref) => cssVar(ref)) : String(value);

StyleDictionary.registerTransform({
  name: 'gradient/css',
  type: 'value',
  transitive: true,
  filter: (token) => token.$type === 'gradient',
  transform: (token) => {
    const angle = token.$extensions?.[GRADIENT_KEY]?.angle ?? '180deg';
    const stops = token.$value.map((s) => `${s.color} ${Math.round(s.position * 1000) / 10}%`);
    return `linear-gradient(${angle}, ${stops.join(', ')})`;
  },
});

// :root variables, then the Responsive layer's tablet and desktop values.
StyleDictionary.registerFormat({
  name: 'css/caielum-variables',
  format: async ({ dictionary, file, options }) => {
    const cssVar = cssVarFor(dictionary);
    const vars = formattedVariables({
      format: 'css',
      dictionary,
      outputReferences: isPlainAlias,
      usesDtcg: true,
      formatting: { indentation: '  ' },
    });
    const breakpoint = (mode) =>
      dictionary.allTokens.find((t) => t.path.join('.') === `breakpoint.${mode}`).$value;
    const media = ['tablet', 'desktop']
      .map((mode) => {
        const lines = dictionary.allTokens
          .filter((t) => t.original.$extensions?.[MODES_KEY]?.[mode])
          .map(
            (t) => `    --${t.name}: ${toCss(t.original.$extensions[MODES_KEY][mode], cssVar)};`,
          );
        return `@media (min-width: ${breakpoint(mode)}) {\n  :root {\n${lines.join('\n')}\n  }\n}\n`;
      })
      .join('\n');
    const header = await fileHeader({ file, options });
    return `${header}:root {\n${vars}\n}\n\n${media}`;
  },
});

// One class per text style, built from the token variables.
StyleDictionary.registerFormat({
  name: 'css/caielum-typography',
  format: async ({ dictionary, file, options }) => {
    const cssVar = cssVarFor(dictionary);
    const props = {
      fontFamily: 'font-family',
      fontWeight: 'font-weight',
      fontSize: 'font-size',
      lineHeight: 'line-height',
      letterSpacing: 'letter-spacing',
    };
    const rules = dictionary.allTokens
      .filter((t) => t.$type === 'typography')
      .map((t) => {
        const body = Object.entries(props)
          .map(([key, prop]) => `  ${prop}: ${toCss(t.original.$value[key], cssVar)};`)
          .join('\n');
        return `.${t.name} {\n${body}\n}`;
      });
    const header = await fileHeader({ file, options });
    return `${header}${rules.join('\n\n')}\n`;
  },
});

// Flat list with resolved values, references and descriptions, for the docs site.
StyleDictionary.registerFormat({
  name: 'json/caielum-docs',
  format: ({ dictionary }) => {
    const tokens = dictionary.allTokens.map((t) => ({
      name: t.path.join('.'),
      cssVar: isComposite(t) ? null : `--${t.name}`,
      className: t.$type === 'typography' ? t.name : null,
      layer: basename(t.filePath, '.tokens.json'),
      type: t.$type,
      value: t.$value,
      reference: isPlainAlias(t) ? t.original.$value.slice(1, -1) : null,
      description: t.$description ?? null,
      modes: t.original.$extensions?.[MODES_KEY] ?? null,
    }));
    return `${JSON.stringify(tokens, null, 2)}\n`;
  },
});

// Colours stay exactly as authored (#rrggbb or #rrggbbaa), so no colour transform.
const cssTransforms = [
  'attribute/cti',
  'name/kebab',
  'fontFamily/css',
  'shadow/css/shorthand',
  'gradient/css',
];

const sd = new StyleDictionary({
  source: ['src/**/*.tokens.json'],
  usesDtcg: true,
  log: { warnings: 'error', verbosity: 'default' },
  platforms: {
    css: {
      prefix: PREFIX,
      transforms: cssTransforms,
      buildPath: 'dist/css/',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/caielum-variables',
          filter: (token) => !isComposite(token),
        },
        { destination: 'typography.css', format: 'css/caielum-typography' },
      ],
    },
    js: {
      transforms: [
        'attribute/cti',
        'name/camel',
        'fontFamily/css',
        'shadow/css/shorthand',
        'gradient/css',
      ],
      buildPath: 'dist/js/',
      files: [
        { destination: 'tokens.js', format: 'javascript/es6' },
        { destination: 'tokens.d.ts', format: 'typescript/es6-declarations' },
      ],
    },
    docs: {
      prefix: PREFIX,
      transforms: cssTransforms,
      buildPath: 'dist/json/',
      files: [{ destination: 'tokens.json', format: 'json/caielum-docs' }],
    },
  },
});

await sd.cleanAllPlatforms();
await sd.buildAllPlatforms();
