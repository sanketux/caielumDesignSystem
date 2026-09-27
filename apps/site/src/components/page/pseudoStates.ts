// Shows hover, pressed, focus and visited without a pointer or keyboard, for documentation only.
// It copies the stylesheet's own :hover, :active, :focus and :visited rules for .cai-* elements onto
// .pseudo-* classes, so what the docs show can never drift from the shipped CSS.
// :focus comes last, after the longer :focus-visible and :focus-within have been replaced.
const MAP: Array<[string, string]> = [
  [':hover', '.pseudo-hover'],
  [':active', '.pseudo-pressed'],
  [':visited', '.pseudo-visited'],
  [':focus-visible', '.pseudo-focus'],
  [':focus-within', '.pseudo-focus'],
  [':focus', '.pseudo-focus'],
];

let installed = false;

export function mirrorPseudoStates(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  const rules: string[] = [];
  const walk = (list: CSSRuleList) => {
    for (const rule of Array.from(list)) {
      if (rule instanceof CSSStyleRule) {
        const selector = rule.selectorText;
        if (!selector.includes('.cai-') || !MAP.some(([p]) => selector.includes(p))) continue;
        const mirrored = MAP.reduce((s, [p, c]) => s.split(p).join(c), selector);
        rules.push(`${mirrored} { ${rule.style.cssText} }`);
      } else if (rule instanceof CSSMediaRule && rule.conditionText.includes('forced-colors')) {
        // High-contrast rules are for that mode only; copying them would draw its system-colour
        // rings, such as the Highlight focus outline, on top of the normal preview.
        continue;
      } else if ('cssRules' in rule) {
        // Media queries such as (hover: hover) are flattened: forced states show everywhere.
        walk((rule as CSSGroupingRule).cssRules);
      }
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      walk(sheet.cssRules);
    } catch {
      // Stylesheets from other origins cannot be read; ours are same-origin.
    }
  }
  const style = document.createElement('style');
  style.dataset.pseudoStates = '';
  style.textContent = rules.join('\n');
  document.head.appendChild(style);
}
