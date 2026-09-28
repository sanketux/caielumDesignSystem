import { Divider } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Divider',
  component: Divider,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 360 }}>
        <span>Continue with Google</span>
        <Story />
        <span>Continue with email</span>
      </div>
    ),
  ],
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Solid: Story = {};
export const Dashed: Story = { args: { variant: 'dashed' } };
export const Label: Story = { args: { label: 'or' } };
export const DashedLabel: Story = {
  name: 'Dashed, label',
  args: { variant: 'dashed', label: 'or' },
};

/** Vertical stretches to the height of its row. */
export const Vertical: Story = {
  decorators: [
    (Story) => (
      <div style={{ display: 'flex', gap: 20, height: 80 }}>
        <span>Kochi</span>
        <Story />
        <span>Munnar</span>
      </div>
    ),
  ],
  args: { orientation: 'vertical' },
};

export const VerticalLabel: Story = {
  name: 'Vertical, label',
  decorators: Vertical.decorators,
  args: { orientation: 'vertical', label: 'or' },
};
