import { Textarea } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  parameters: { layout: 'padded' },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: 'Special requests',
    placeholder: 'Dates you cannot move, dietary needs, anyone travelling with reduced mobility',
    helperText: 'Optional. Anything that would help us plan.',
    required: false,
    disabled: false,
    readOnly: false,
  },
  argTypes: {
    error: { control: 'text' },
    onChange: { action: 'changed' },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change the controls below to try every state and part. Type a few lines to see it grow. */
export const Playground: Story = {};

export const Filled: Story = {
  args: { defaultValue: 'Vegetarian meals for two of us, and a ground-floor room for my father.' },
};

export const Error: Story = {
  args: {
    label: 'Tell us about your trip',
    placeholder: undefined,
    required: true,
    helperText: 'Where, when and who is travelling.',
    error: 'Tell us where and when you would like to go.',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 'Vegetarian meals for two of us, and a ground-floor room for my father.',
  },
};

export const ReadOnly: Story = {
  name: 'Read-only',
  args: {
    label: 'Your request',
    readOnly: true,
    value: 'Vegetarian meals for two of us, and a ground-floor room for my father.',
    helperText: 'Sent on 12 March. Call us to change it.',
  },
};

export const LongText: Story = {
  name: 'Long text',
  args: {
    defaultValue:
      'We would like to travel in the second week of December. Two adults and a six-year-old.\n\n' +
      'My father uses a wheelchair, so we need step-free rooms and transfers.\n\n' +
      'We are vegetarian, and would love one cooking class if there is time.',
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
        { key: 'error', error: 'Tell us a little about what you need.' },
        { key: 'disabled', disabled: true },
        { key: 'readonly', readOnly: true },
      ].flatMap(({ key, ...state }) =>
        [false, true].map((filled) => (
          <Textarea
            key={`${key}-${filled}`}
            label={`Special requests (${key}, ${filled ? 'filled' : 'empty'})`}
            placeholder="Dietary needs, mobility, dates you cannot move"
            helperText="Optional. Anything that would help us plan."
            {...(filled ? { defaultValue: 'Vegetarian meals, and a ground-floor room.' } : {})}
            {...state}
          />
        )),
      )}
    </div>
  ),
};
