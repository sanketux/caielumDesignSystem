import { Progress } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta = {
  title: 'Components/Progress',
  component: Progress,
  parameters: { layout: 'padded' },
  args: { label: 'Trip builder', value: 3 },
  argTypes: { value: { control: { type: 'range', min: 0, max: 8, step: 1 } } },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const FirstStep: Story = { name: 'First step', args: { value: 1 } };
export const Done: Story = { args: { value: 8 } };

/** Another count: the segments are cut to fit. */
export const ThreeSteps: Story = {
  name: 'Three steps',
  args: { label: 'Checkout', value: 2, steps: 3, valueText: 'Step 2 of 3: Payment' },
};

/** Back and Next move the bar; its fill grows to the new step. */
export const MovingBetweenSteps: Story = {
  name: 'Moving between steps',
  render: function MovingBetweenSteps(args) {
    const [step, setStep] = useState(3);
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <Progress {...args} value={step} valueText={`Question ${step} of 8`} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>
            Back
          </button>
          <button type="button" disabled={step === 8} onClick={() => setStep(step + 1)}>
            Next
          </button>
        </div>
      </div>
    );
  },
};
