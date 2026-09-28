import { Listbox, type ListboxOption } from '@sanketux/react';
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

// Listbox's value type depends on its mode, so each story renders it directly.
const meta: Meta = {
  title: 'Components/Listbox',
  component: Listbox,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj;

/** Tab into the list, then use the arrows, Home, End and letters. */
export const Single: Story = {
  render: () => <Listbox label="Destination" options={destinations} defaultValue="kashmir" />,
};

export const SingleRadio: Story = {
  name: 'Single radio',
  render: () => (
    <Listbox
      label="Tier"
      mode="single-radio"
      defaultValue="deluxe"
      options={[
        { value: 'standard', label: 'Standard' },
        { value: 'deluxe', label: 'Deluxe' },
        { value: 'premium', label: 'Premium' },
        { value: 'luxury', label: 'Luxury' },
      ]}
    />
  ),
};

export const Multi: Story = {
  render: () => (
    <Listbox
      label="Trip type"
      mode="multi"
      defaultValue={['honeymoon', 'leisure']}
      options={[
        { value: 'honeymoon', label: 'Honeymoon' },
        { value: 'leisure', label: 'Leisure' },
        { value: 'adventure', label: 'Adventure' },
        { value: 'culture', label: 'Culture' },
        { value: 'kids', label: 'Kids Paradise' },
      ]}
    />
  ),
};

export const IconsAndDisabled: Story = {
  name: 'Icons and a disabled row',
  render: () => (
    <Listbox
      label="Destination"
      options={destinations.map((o, i) => ({ ...o, icon: <MapPin />, disabled: i === 2 }))}
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <Listbox label="Destination" options={[]} emptyHint="Try a different spelling or place" />
  ),
};
