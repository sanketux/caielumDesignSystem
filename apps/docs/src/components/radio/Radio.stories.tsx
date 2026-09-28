import { Radio } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Radio',
  component: Radio,
  parameters: { layout: 'padded' },
  args: { label: 'Deluxe', defaultChecked: false, disabled: false, hideLabel: false },
  argTypes: { onChange: { action: 'changed' } },
} satisfies Meta<typeof Radio>;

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
  args: { label: 'Choose Deluxe', hideLabel: true },
};

/** A group under a legend: one Tab stop, arrow keys move and pick. */
export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 4 }}>
      <legend style={{ fontWeight: 600, marginBottom: 8 }}>Hotel tier</legend>
      <Radio label="Standard" name="tier" value="standard" />
      <Radio label="Deluxe" name="tier" value="deluxe" defaultChecked />
      <Radio label="Luxury" name="tier" value="luxury" />
      <Radio label="Villa" name="tier" value="villa" disabled />
    </fieldset>
  ),
};
