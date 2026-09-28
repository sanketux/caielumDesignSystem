// The sidebar. Every entry is a page on this site; nothing here leads into the workshop.
export interface NavItem {
  label: string;
  href: string;
  /** Shown beside the label, for components that are not built yet. */
  tag?: 'Soon';
  /** Sections inside the page, shown as a folder in the sidebar. */
  sections?: Array<{ id: string; label: string }>;
}

/** The tabs every component page has, in this order. The page and the sidebar both read it. */
export const componentSections = [
  { id: 'overview', label: 'Overview' },
  { id: 'examples', label: 'Examples' },
  { id: 'code', label: 'Code' },
  { id: 'api', label: 'API' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'tokens', label: 'Tokens' },
];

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
      { label: 'Button', href: '/components/button/', sections: componentSections },
      { label: 'Input field', href: '/components/input-field/', sections: componentSections },
      { label: 'Link', href: '/components/link/', sections: componentSections },
      { label: 'Textarea', href: '/components/textarea/', sections: componentSections },
      { label: 'Checkbox', href: '/components/checkbox/', sections: componentSections },
      { label: 'Chip', href: '/components/chip/', sections: componentSections },
      { label: 'Radio', href: '/components/radio/', sections: componentSections },
      { label: 'Switch', href: '/components/switch/', sections: componentSections },
      { label: 'Date picker', href: '/components/date-picker/', sections: componentSections },
      { label: 'Listbox', href: '/components/listbox/', sections: componentSections },
      { label: 'Select', href: '/components/select/', sections: componentSections },
      { label: 'Combobox', href: '/components/combobox/', sections: componentSections },
      { label: 'Stepper', href: '/components/stepper/', sections: componentSections },
      {
        label: 'Segmented control',
        href: '/components/segmented-control/',
        sections: componentSections,
      },
      { label: 'Bottom sheet', href: '/components/bottom-sheet/', sections: componentSections },
      { label: 'Dialog', href: '/components/dialog/', sections: componentSections },
      { label: 'Accordion', href: '/components/accordion/', sections: componentSections },
      { label: 'Alert', href: '/components/alert/', sections: componentSections },
      { label: 'Avatar', href: '/components/avatar/', sections: componentSections },
      { label: 'Badge', href: '/components/badge/', sections: componentSections },
      { label: 'Tooltip', href: '/components/tooltip/', sections: componentSections },
      { label: 'Progress', href: '/components/progress/', sections: componentSections },
      { label: 'Breadcrumb', href: '/components/breadcrumb/', sections: componentSections },
      { label: 'Scrim', href: '/components/scrim/', sections: componentSections },
      { label: 'Divider', href: '/components/divider/', sections: componentSections },
      { label: 'Carousel dots', href: '/components/carousel-dots/', sections: componentSections },
    ],
  },
  {
    title: 'Patterns',
    items: [
      { label: 'OTP input', href: '/patterns/otp-input/', sections: componentSections },
      { label: 'Empty state', href: '/patterns/empty-state/', sections: componentSections },
      { label: 'App header', href: '/patterns/app-header/', sections: componentSections },
      { label: 'Enquiry form', href: '/patterns/enquiry-form/', sections: componentSections },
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
