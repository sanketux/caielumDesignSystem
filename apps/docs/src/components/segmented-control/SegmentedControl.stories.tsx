import { SegmentedControl, type SegmentedOption } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const tiers: SegmentedOption[] = [
  { value: 'standard', label: 'Standard', sublabel: '₹22,400' },
  { value: 'deluxe', label: 'Deluxe', sublabel: '₹28,600' },
  { value: 'premium', label: 'Premium', sublabel: '₹36,900' },
  { value: 'luxury', label: 'Luxury', sublabel: '₹52,200' },
];

const meta = {
  title: 'Components/Segmented control',
  component: SegmentedControl,
  parameters: { layout: 'padded' },
  args: { label: 'Hotel tier', options: tiers, defaultValue: 'standard', disabled: false },
  argTypes: { onChange: { action: 'changed' } },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click a segment, or Tab in and use the arrow keys. */
export const Tiers: Story = {};

/** Under 480px wide the segments go into two columns. */
export const Phone: Story = {
  decorators: [
    (Story) => (
      <div style={{ width: 344 }}>
        <Story />
      </div>
    ),
  ],
};

export const ThreeOptions: Story = {
  name: 'Three options',
  args: { options: tiers.slice(0, 3) },
};

export const NoPrices: Story = {
  name: 'No prices',
  args: {
    label: 'Dates',
    defaultValue: 'flexible',
    options: [
      { value: 'flexible', label: 'Flexible' },
      { value: 'fixed', label: 'Fixed dates' },
    ],
  },
};

export const DisabledOption: Story = {
  name: 'One option disabled',
  args: { options: tiers.map((t) => (t.value === 'luxury' ? { ...t, disabled: true } : t)) },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'deluxe' } };
