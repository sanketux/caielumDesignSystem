import { Checkbox } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  parameters: { layout: 'padded' },
  args: { label: 'Honeymoon', defaultChecked: false, disabled: false, hideLabel: false },
  argTypes: { onChange: { action: 'changed' } },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click it, or Tab to it and press Space. */
export const Playground: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledChecked: Story = {
  name: 'Disabled, checked',
  args: { disabled: true, defaultChecked: true },
};

export const HiddenLabel: Story = {
  name: 'Hidden label',
  args: { label: 'Choose Kashmir', hideLabel: true },
};

/** A group under a legend, so the Accessibility panel checks it together. */
export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 4 }}>
      <legend style={{ fontWeight: 600, marginBottom: 8 }}>Trip type</legend>
      <Checkbox label="Honeymoon" name="types" value="honeymoon" defaultChecked />
      <Checkbox label="Leisure" name="types" value="leisure" defaultChecked />
      <Checkbox label="Adventure" name="types" value="adventure" />
      <Checkbox label="Culture" name="types" value="culture" disabled />
    </fieldset>
  ),
};
