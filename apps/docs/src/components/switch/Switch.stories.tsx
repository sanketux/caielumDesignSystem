import { Switch } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  parameters: { layout: 'padded' },
  args: {
    label: 'This is my WhatsApp number',
    defaultChecked: false,
    disabled: false,
    hideLabel: false,
  },
  argTypes: { onChange: { action: 'changed' } },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click it, or Tab to it and press Space. The knob slides; hold it down to see it stretch. */
export const Playground: Story = {};

export const On: Story = { args: { defaultChecked: true } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledOn: Story = {
  name: 'Disabled, on',
  args: { disabled: true, defaultChecked: true },
};

export const HiddenLabel: Story = {
  name: 'Hidden label',
  args: { label: 'Email me trip updates', hideLabel: true },
};

/** A setting that saves at once: the parent keeps the state. */
export const Controlled: Story = {
  parameters: { controls: { disable: true } },
  render: function Render() {
    const [on, setOn] = useState(true);
    return (
      <div style={{ display: 'grid', gap: 8 }}>
        <Switch
          label="Trip updates on WhatsApp"
          checked={on}
          onChange={(e) => setOn(e.target.checked)}
        />
        <small>Trip updates are {on ? 'on' : 'off'}.</small>
      </div>
    );
  },
};
