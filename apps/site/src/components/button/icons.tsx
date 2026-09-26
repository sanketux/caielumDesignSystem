// Placeholder icons for examples. The Caielum icon set is not packaged for code yet.
// Each icon is defined once and rendered either as React or as an SVG string for HTML.
export const ICONS = {
  plus: { component: 'PlusIcon', paths: ['M12 5v14', 'M5 12h14'] },
  arrow: { component: 'ArrowRightIcon', paths: ['M4 12h16', 'M14 6l6 6-6 6'] },
  back: { component: 'ArrowLeftIcon', paths: ['M20 12H4', 'M10 6l-6 6 6 6'] },
  trash: {
    component: 'TrashIcon',
    paths: ['M4 7h16', 'M10 11v6', 'M14 11v6', 'M6 7l1 13h10l1-13', 'M9 7V4h6v3'],
  },
  heart: {
    component: 'HeartIcon',
    paths: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  },
  share: { component: 'ShareIcon', paths: ['M12 4v11', 'M7 9l5-5 5 5', 'M5 14v5h14v-5'] },
} as const;

export type IconKey = keyof typeof ICONS;

const ATTRS =
  'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';

export function iconSvg(key: IconKey): string {
  return `<svg ${ATTRS}>${ICONS[key].paths.map((d) => `<path d="${d}"></path>`).join('')}</svg>`;
}

export function Icon({ name }: { name: IconKey }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name].paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
