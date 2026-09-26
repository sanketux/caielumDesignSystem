// Icons for the examples: Phosphor glyphs, regular weight, the same set CaielumIcons uses in Figma.
// Each is read once from @phosphor-icons/core and rendered either as React or as an SVG string.
import arrowLeft from '@phosphor-icons/core/regular/arrow-left.svg?raw';
import arrowRight from '@phosphor-icons/core/regular/arrow-right.svg?raw';
import heart from '@phosphor-icons/core/regular/heart.svg?raw';
import plus from '@phosphor-icons/core/regular/plus.svg?raw';
import shareNetwork from '@phosphor-icons/core/regular/share-network.svg?raw';
import trash from '@phosphor-icons/core/regular/trash.svg?raw';

const glyph = (svg: string) => svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');

/** `component` is the name to import from @phosphor-icons/react. */
export const ICONS = {
  plus: { component: 'Plus', glyph: glyph(plus) },
  arrow: { component: 'ArrowRight', glyph: glyph(arrowRight) },
  back: { component: 'ArrowLeft', glyph: glyph(arrowLeft) },
  trash: { component: 'Trash', glyph: glyph(trash) },
  heart: { component: 'Heart', glyph: glyph(heart) },
  share: { component: 'ShareNetwork', glyph: glyph(shareNetwork) },
} as const;

export type IconKey = keyof typeof ICONS;

export function iconSvg(key: IconKey): string {
  return `<svg viewBox="0 0 256 256" fill="currentColor">${ICONS[key].glyph}</svg>`;
}

export function Icon({ name }: { name: IconKey }) {
  return (
    <svg
      viewBox="0 0 256 256"
      fill="currentColor"
      dangerouslySetInnerHTML={{ __html: ICONS[name].glyph }}
    />
  );
}
