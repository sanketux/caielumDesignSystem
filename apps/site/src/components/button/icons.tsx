// Icons for the component examples: Phosphor glyphs, regular weight, the same set CaielumIcons uses in Figma.
// Each is read once from @phosphor-icons/core and rendered either as React or as an SVG string.
import arrowLeft from '@phosphor-icons/core/regular/arrow-left.svg?raw';
import arrowRight from '@phosphor-icons/core/regular/arrow-right.svg?raw';
import arrowSquareOut from '@phosphor-icons/core/regular/arrow-square-out.svg?raw';
import calendarBlank from '@phosphor-icons/core/regular/calendar-blank.svg?raw';
import clock from '@phosphor-icons/core/regular/clock.svg?raw';
import envelopeSimple from '@phosphor-icons/core/regular/envelope-simple.svg?raw';
import heart from '@phosphor-icons/core/regular/heart.svg?raw';
import info from '@phosphor-icons/core/regular/info.svg?raw';
import list from '@phosphor-icons/core/regular/list.svg?raw';
import magnifyingGlass from '@phosphor-icons/core/regular/magnifying-glass.svg?raw';
import mapPin from '@phosphor-icons/core/regular/map-pin.svg?raw';
import minus from '@phosphor-icons/core/regular/minus.svg?raw';
import plus from '@phosphor-icons/core/regular/plus.svg?raw';
import sealCheck from '@phosphor-icons/core/regular/seal-check.svg?raw';
import shareNetwork from '@phosphor-icons/core/regular/share-network.svg?raw';
import star from '@phosphor-icons/core/regular/star.svg?raw';
import tag from '@phosphor-icons/core/regular/tag.svg?raw';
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
  search: { component: 'MagnifyingGlass', glyph: glyph(magnifyingGlass) },
  pin: { component: 'MapPin', glyph: glyph(mapPin) },
  calendar: { component: 'CalendarBlank', glyph: glyph(calendarBlank) },
  mail: { component: 'EnvelopeSimple', glyph: glyph(envelopeSimple) },
  star: { component: 'Star', glyph: glyph(star) },
  verified: { component: 'SealCheck', glyph: glyph(sealCheck) },
  clock: { component: 'Clock', glyph: glyph(clock) },
  tag: { component: 'Tag', glyph: glyph(tag) },
  external: { component: 'ArrowSquareOut', glyph: glyph(arrowSquareOut) },
  menu: { component: 'List', glyph: glyph(list) },
  info: { component: 'Info', glyph: glyph(info) },
  minus: { component: 'Minus', glyph: glyph(minus) },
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
