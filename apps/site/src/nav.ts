// The sidebar. Pages not yet moved to this site link to the workshop (Storybook),
// which is published alongside it at /workshop/.
export interface NavItem {
  label: string;
  href: string;
  /** Shown beside the label, for pages that are not on this site yet. */
  tag?: 'Soon' | 'Workshop';
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

const workshop = (id: string) => `/workshop/?path=/docs/${id}--overview`;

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
      { label: 'Colour', href: workshop('foundations-colour'), tag: 'Workshop' },
      { label: 'Typography', href: workshop('foundations-typography'), tag: 'Workshop' },
      {
        label: 'Spacing and shape',
        href: workshop('foundations-spacing-and-shape'),
        tag: 'Workshop',
      },
      {
        label: 'Elevation',
        href: workshop('foundations-elevation-and-gradients'),
        tag: 'Workshop',
      },
      { label: 'Layout', href: workshop('foundations-layout'), tag: 'Workshop' },
    ],
  },
  {
    title: 'Components',
    items: [
      { label: 'Button', href: workshop('components-button'), tag: 'Workshop' },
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
