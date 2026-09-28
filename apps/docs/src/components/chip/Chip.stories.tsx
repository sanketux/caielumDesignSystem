import { Chip } from '@sanketux/react';
import { Heart, MapPin } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta = {
  title: 'Components/Chip',
  component: Chip,
  parameters: { layout: 'centered' },
  args: { children: 'Hills', defaultSelected: false, disabled: false },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { defaultSelected: true } };
export const WithIcon: Story = {
  name: 'With icon',
  args: { icon: <MapPin />, children: 'Near me' },
};
export const Disabled: Story = { args: { disabled: true } };
export const DisabledOn: Story = {
  name: 'Disabled, on',
  args: { disabled: true, defaultSelected: true },
};

/** Filters: any number on. */
export const Filters: Story = {
  render: () => (
    <div role="group" aria-label="Themes" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <Chip>Beaches</Chip>
      <Chip defaultSelected>Hills</Chip>
      <Chip defaultSelected>Heritage</Chip>
      <Chip icon={<Heart />}>Saved</Chip>
    </div>
  ),
};

/** One at a time: the page keeps the value. */
export const OneAtATime: Story = {
  name: 'One at a time',
  render: function OneAtATime() {
    const [length, setLength] = useState('week');
    return (
      <div role="group" aria-label="Trip length" style={{ display: 'flex', gap: 8 }}>
        {[
          ['weekend', 'Weekend'],
          ['week', 'A week'],
          ['fortnight', 'Two weeks'],
        ].map(([value, label]) => (
          <Chip key={value} selected={length === value} onSelectedChange={() => setLength(value!)}>
            {label}
          </Chip>
        ))}
      </div>
    );
  },
};
