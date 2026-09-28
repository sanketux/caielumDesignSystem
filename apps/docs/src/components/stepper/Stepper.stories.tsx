import { Stepper, StepperRow } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Stepper',
  component: Stepper,
  parameters: { layout: 'centered' },
  args: { 'aria-label': 'Rooms', defaultValue: 2, min: 1, max: 4 },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Minus looks unavailable but keeps focus. */
export const AtMin: Story = { name: 'At min', args: { defaultValue: 1 } };
/** Plus looks unavailable but keeps focus. */
export const AtMax: Story = { name: 'At max', args: { defaultValue: 4 } };
export const Disabled: Story = { args: { disabled: true } };

/** The row names the stepper with its label and describes it with its sublabel. */
export const Travellers: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, width: 400 }}>
      <StepperRow label="Adults" sublabel="12 years and above" defaultValue={2} min={1} max={9} />
      <StepperRow label="Children" sublabel="2 to 11 years" min={0} max={4} />
      <StepperRow label="Infants" sublabel="Under 2" min={0} max={2} disabled />
    </div>
  ),
};
