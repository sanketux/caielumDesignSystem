import { Combobox, type ListboxOption } from '@caielum/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const destinations: ListboxOption[] = [
  { value: 'kashmir', label: 'Kashmir', meta: '8 packages' },
  { value: 'karnataka', label: 'Karnataka', meta: '6 packages' },
  { value: 'kanyakumari', label: 'Kanyakumari', meta: '3 packages' },
  { value: 'kerala', label: 'Kerala', meta: '9 packages' },
  { value: 'goa', label: 'Goa', meta: '7 packages' },
  { value: 'ladakh', label: 'Ladakh', meta: '5 packages', disabled: true },
  { value: 'rajasthan', label: 'Rajasthan', meta: '11 packages' },
  { value: 'sikkim', label: 'Sikkim', meta: '3 packages' },
];

const common = {
  label: 'Destination',
  options: destinations,
  placeholder: 'Search destinations',
  helperText: 'Type a place, or pick from the list.',
};

// The value type depends on `multiple`, so each story renders the combobox directly. Below 744
// wide, as in the Mobile viewport, the field opens a bottom sheet with its own search.
const meta: Meta = {
  title: 'Components/Combobox',
  component: Combobox,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 400 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj;

/** Type to filter; the arrows move, Enter picks, Escape closes and then clears. */
export const Default: Story = {
  render: function Default() {
    const [value, setValue] = useState<string | null>(null);
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Combobox {...common} value={value} onChange={setValue} />
        <p style={{ margin: 0, fontSize: 13 }}>Value: {value ?? 'none'}</p>
      </div>
    );
  },
};

/** Several places, as Chips under the field. */
export const Several: Story = {
  render: function Several() {
    const [value, setValue] = useState<string[]>(['goa']);
    return <Combobox {...common} label="Destinations" multiple value={value} onChange={setValue} />;
  },
};

/** Typed text that matches no option can be the value, through a "Use …" option. */
export const FreeText: Story = {
  name: 'Free text',
  render: () => (
    <Combobox
      {...common}
      label="Hotel"
      placeholder="Search or type a hotel"
      helperText="Not listed? Type its name."
      allowCustomValue
    />
  ),
};

/** Options from a server: the filter is off, and the list says it is searching. */
export const ServerSearch: Story = {
  name: 'Server search',
  render: function ServerSearch() {
    const [options, setOptions] = useState<ListboxOption[]>(destinations);
    const [loading, setLoading] = useState(false);
    return (
      <Combobox
        {...common}
        options={options}
        filter={false}
        loading={loading}
        onInputChange={(text) => {
          setLoading(true);
          setTimeout(() => {
            setOptions(
              destinations.filter((o) => o.label.toLowerCase().includes(text.toLowerCase())),
            );
            setLoading(false);
          }, 600);
        }}
      />
    );
  },
};

export const WithError: Story = {
  name: 'Error',
  render: () => <Combobox {...common} error="Choose a destination from the list" />,
};

export const Disabled: Story = {
  render: () => <Combobox {...common} disabled defaultValue="kerala" />,
};
