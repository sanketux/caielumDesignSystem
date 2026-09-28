import { InputField } from '@sanketux/react';
import { CalendarBlank, EnvelopeSimple, MagnifyingGlass } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const icons = {
  none: undefined,
  mail: <EnvelopeSimple />,
  search: <MagnifyingGlass />,
  calendar: <CalendarBlank />,
};

const meta = {
  title: 'Components/InputField',
  component: InputField,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Email',
    type: 'email',
    placeholder: 'name@example.com',
    helperText: 'We reply within a day.',
    required: true,
    disabled: false,
    readOnly: false,
  },
  argTypes: {
    leadingIcon: { control: 'select', options: Object.keys(icons), mapping: icons },
    trailingIcon: { control: 'select', options: Object.keys(icons), mapping: icons },
    error: { control: 'text' },
    prefix: { control: 'text' },
    onChange: { action: 'changed' },
  },
} satisfies Meta<typeof InputField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change the controls below to try every state and part. */
export const Playground: Story = {};

export const Filled: Story = { args: { defaultValue: 'asha.rao@example.com' } };

export const Error: Story = {
  args: { defaultValue: 'asha.rao@', error: 'Enter an email like name@example.com.' },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'asha.rao@example.com' } };

export const ReadOnly: Story = {
  name: 'Read-only',
  args: {
    label: 'Booking reference',
    type: 'text',
    readOnly: true,
    value: 'CAI-2026-4821',
    helperText: 'Quote this when you call us.',
    required: false,
  },
};

export const PhoneWithPrefix: Story = {
  name: 'Phone with prefix',
  args: {
    label: 'Phone',
    type: 'tel',
    prefix: '+91',
    placeholder: '98765 43210',
    helperText: 'A Caielum travel expert calls you once.',
  },
};

export const SearchWithHiddenLabel: Story = {
  name: 'Search, hidden label',
  args: {
    label: 'Search destinations',
    hideLabel: true,
    type: 'search',
    leadingIcon: <MagnifyingGlass />,
    placeholder: 'Kerala, Ladakh, Bali…',
    helperText: undefined,
    required: false,
    showMessage: false,
  },
};

/** Every state at once, empty and filled, so the Accessibility panel checks them together. */
export const AllStates: Story = {
  name: 'All states',
  parameters: { controls: { disable: true } },
  decorators: [],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 300px)', gap: 24 }}>
      {[
        { key: 'default' },
        { key: 'error', error: 'Enter an email like name@example.com.' },
        { key: 'disabled', disabled: true },
        { key: 'readonly', readOnly: true },
      ].flatMap(({ key, ...state }) =>
        [false, true].map((filled) => (
          <InputField
            key={`${key}-${filled}`}
            label={`Email (${key}, ${filled ? 'filled' : 'empty'})`}
            type="email"
            placeholder="name@example.com"
            helperText="We reply within a day."
            {...(filled ? { defaultValue: 'asha.rao@example.com' } : {})}
            {...state}
          />
        )),
      )}
    </div>
  ),
};
