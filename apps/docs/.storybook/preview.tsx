import '@fontsource/ubuntu/700.css';
import '@caielum/web/caielum.css';
import '@caielum/web/base.css';
import './docs.css';
import type { Preview } from '@storybook/react-vite';
import theme from './theme';

const preview: Preview = {
  parameters: {
    layout: 'centered',
    docs: { theme, toc: { headingSelector: 'h2, h3' } },
    controls: { expanded: true, sort: 'requiredFirst' },
    a11y: { test: 'error' },
    viewport: {
      options: {
        mobile: { name: 'Mobile 390', styles: { width: '390px', height: '844px' } },
        tablet: { name: 'Tablet 744', styles: { width: '744px', height: '1133px' } },
        desktop: { name: 'Desktop 1440', styles: { width: '1440px', height: '1024px' } },
      },
    },
    options: {
      storySort: {
        order: [
          'Getting started',
          ['Introduction', 'Installation'],
          'Foundations',
          ['Colour', 'Typography', 'Spacing and shape', 'Elevation and gradients', 'Layout'],
          'Components',
          'Guides',
          [
            'Accessibility and interaction',
            'Contributing and governance',
            'Releases and migration',
          ],
        ],
      },
    },
  },
};

export default preview;
