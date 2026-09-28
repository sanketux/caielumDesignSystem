import { Alert } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta = {
  title: 'Components/Alert',
  component: Alert,
  parameters: { layout: 'padded' },
  args: {
    intent: 'info',
    title: 'Hotels may be substituted.',
    children:
      'If a listed hotel is unavailable for your dates we will move you to the same category or better, and tell you before you pay anything.',
    showIcon: true,
    toast: false,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};
export const Positive: Story = { args: { intent: 'positive' } };
export const Notice: Story = { args: { intent: 'notice' } };
export const Negative: Story = { args: { intent: 'negative' } };

export const NoTitle: Story = { name: 'No title', args: { title: undefined } };

/** A toast: the close button, elevation 2 and a 420 cap. role="status" announces it. */
export const Toast: Story = {
  render: function Toast() {
    const [shown, setShown] = useState(true);
    return shown ? (
      <Alert
        intent="positive"
        title="Enquiry sent."
        toast
        role="status"
        onDismiss={() => setShown(false)}
      >
        A destination expert will call you today.
      </Alert>
    ) : (
      <button type="button" onClick={() => setShown(true)}>
        Show it again
      </button>
    );
  },
};
