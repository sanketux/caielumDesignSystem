import { Select, type ListboxOption } from '@sanketux/react';
import { MapPin } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const destinations: ListboxOption[] = [
  { value: 'kashmir', label: 'Kashmir', meta: '8 packages' },
  { value: 'karnataka', label: 'Karnataka', meta: '6 packages' },
  { value: 'kanyakumari', label: 'Kanyakumari', meta: '3 packages' },
  { value: 'kaziranga', label: 'Kaziranga', meta: '2 packages' },
  { value: 'kasol', label: 'Kasol', meta: '4 packages' },
  { value: 'kerala', label: 'Kerala', meta: '9 packages' },
  { value: 'kutch', label: 'Kutch', meta: '1 package' },
];
const tiers: ListboxOption[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'premium', label: 'Premium' },
  { value: 'luxury', label: 'Luxury' },
];

const meta = {
  title: 'Components/Select',
  component: Select,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Destination',
    options: destinations,
    required: true,
    helperText: 'We plan the whole trip around it.',
  },
  argTypes: { onChange: { action: 'changed' } },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click it, or Tab to it and press Down. Narrow the window below 744px for the phone sheet. */
export const Playground: Story = {};

export const Inset: Story = {
  args: { label: 'Tier', labelPosition: 'inset', options: tiers, defaultValue: 'deluxe' },
};

export const ErrorState: Story = {
  name: 'Error',
  args: { error: 'Choose a destination to continue' },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'kerala' } };

export const WithIcons: Story = {
  name: 'With icons',
  args: { options: destinations.map((o) => ({ ...o, icon: <MapPin /> })) },
};

export const DisabledOption: Story = {
  name: 'Disabled option',
  args: {
    options: destinations.map((o) => (o.value === 'kanyakumari' ? { ...o, disabled: true } : o)),
  },
};
