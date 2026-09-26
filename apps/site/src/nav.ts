// The sidebar. Every entry is a page on this site; nothing here leads into the workshop.
export interface NavItem {
  label: string;
  href: string;
  /** Shown beside the label, for components that are not built yet. */
  tag?: 'Soon';
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const nav: NavGroup[] = [
  {
    title: 'Getting started',
    items: [
      { label: 'Introduction', href: '/' },
      { label: 'Installation', href: '/getting-started/installation/' },
    ],
  },
  {
    title: 'Foundations',
    items: [
      { label: 'Colour', href: '/foundations/colour/' },
      { label: 'Typography', href: '/foundations/typography/' },
      { label: 'Spacing and shape', href: '/foundations/spacing-and-shape/' },
      { label: 'Elevation and gradients', href: '/foundations/elevation/' },
      { label: 'Icons', href: '/foundations/icons/' },
      { label: 'Layout', href: '/foundations/layout/' },
    ],
  },
  {
    title: 'Components',
    items: [
      { label: 'Button', href: '/components/button/' },
      { label: 'Input field', href: '', tag: 'Soon' },
      { label: 'Select', href: '', tag: 'Soon' },
      { label: 'Listbox', href: '', tag: 'Soon' },
      { label: 'Dialog', href: '', tag: 'Soon' },
      { label: 'Bottom sheet', href: '', tag: 'Soon' },
      { label: 'Date picker', href: '', tag: 'Soon' },
    ],
  },
  {
    title: 'Guides',
    items: [
      { label: 'Accessibility', href: '/guides/accessibility/' },
      { label: 'Contributing and governance', href: '/guides/contributing/' },
      { label: 'Releases and migration', href: '/guides/releases/' },
    ],
  },
];
