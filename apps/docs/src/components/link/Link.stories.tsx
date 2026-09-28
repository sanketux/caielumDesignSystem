import { Link } from '@sanketux/react';
import { ArrowSquareOut } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Link',
  component: Link,
  parameters: { layout: 'centered' },
  args: { href: '#itinerary', children: 'Read the full itinerary' },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const ToAnotherSite: Story = {
  name: 'To another site',
  args: {
    href: 'https://www.keralatourism.org',
    target: '_blank',
    rel: 'noreferrer',
    icon: <ArrowSquareOut />,
    children: 'Kerala Tourism',
  },
};

/** It takes the size of the text around it. */
export const InASentence: Story = {
  name: 'In a sentence',
  render: (args) => (
    <p style={{ maxWidth: 420, fontFamily: 'Aspekta, sans-serif', lineHeight: 1.5 }}>
      Hotels may be swapped for the same category or better. <Link {...args} />.
    </p>
  ),
};
