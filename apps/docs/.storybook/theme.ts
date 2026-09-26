import { create } from 'storybook/theming/create';

// Light only, navy text, restrained gold accent, soft corners.
export default create({
  base: 'light',
  brandTitle: `<span style="display:flex;align-items:center;gap:10px">
    <img src="./brand/caielum-mark-64.png" width="28" height="28" alt="" />
    <span style="line-height:1.25">Caielum workshop<br />
      <small style="font-weight:400;font-size:12px;opacity:.75">← Back to the docs</small></span>
  </span>`,
  // The workshop is published inside the docs site, so the title leads back to it.
  brandUrl: '/',
  brandTarget: '_self',
  colorPrimary: '#133d63',
  colorSecondary: '#133d63',
  appBg: '#f4f0ed',
  appContentBg: '#ffffff',
  appPreviewBg: '#ffffff',
  appBorderColor: '#e8e3de',
  appBorderRadius: 12,
  textColor: '#110f0e',
  textMutedColor: '#5e5a56',
  barBg: '#ffffff',
  barSelectedColor: '#133d63',
  barHoverColor: '#365c81',
  inputBorderRadius: 8,
  fontBase: "Aspekta, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  fontCode: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
});
