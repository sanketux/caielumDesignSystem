import { Breadcrumb } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const trail = [
  { label: 'Home', href: '#' },
  { label: 'Packages', href: '#' },
  { label: 'Kerala', href: '#' },
  { label: 'Munnar', href: '#' },
  { label: 'Kerala Backwaters & Hills Escape' },
];

const meta = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  parameters: { layout: 'padded' },
  args: { items: [trail[0]!, trail[1]!, trail[4]!] },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreeLevels: Story = { name: '3 levels' };
export const TwoLevels: Story = { name: '2 levels', args: { items: [trail[0]!, trail[4]!] } };
export const FourLevels: Story = {
  name: '4 levels',
  args: { items: [trail[0]!, trail[1]!, trail[2]!, trail[4]!] },
};

/** Five levels, cut to three. The ellipsis shows the rest. */
export const Truncated: Story = { args: { items: trail, maxItems: 3 } };

/** For narrow screens: the level above. */
export const BackLink: Story = { name: 'Back link', args: { variant: 'back' } };

/** The trail runs from the right and the carets point left. */
export const RightToLeft: Story = {
  name: 'Right to left',
  render: (args) => (
    <div dir="rtl">
      <Breadcrumb {...args} items={trail} />
    </div>
  ),
};
