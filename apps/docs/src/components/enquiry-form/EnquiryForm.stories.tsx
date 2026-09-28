import { Button, EnquiryForm } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const CONTEXT =
  'Sending: Kerala Backwaters & Hills Escape · Standard · Couple · 2 travellers · flexible dates';
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const meta = {
  title: 'Patterns/Enquiry form',
  component: EnquiryForm,
  parameters: { layout: 'padded' },
  args: {
    context: CONTEXT,
    onSubmit: () => wait(1200),
    success: {
      message: 'Reference ENQ-4821. We’ve sent a copy to your WhatsApp.',
      action: <Button intent="secondary">Download the itinerary</Button>,
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 760 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EnquiryForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Fill it in and send: it checks the fields, sends for a moment, then thanks you. */
export const Default: Story = {};

/** Prefilled for someone signed in: they only check it and send. */
export const SignedIn: Story = {
  name: 'Signed in',
  args: { defaultValues: { name: 'Asha Menon', mobile: '98220 00000', email: 'asha@example.com' } },
};

/** Sending fails: the Negative Alert says so, and the fields come back to send again. */
export const SendingFails: Story = {
  name: 'Sending fails',
  args: {
    defaultValues: { name: 'Asha Menon', mobile: '98220 00000' },
    onSubmit: async () => {
      await wait(800);
      throw new Error('Not sent');
    },
  },
};

/** In a narrow column the rows stack, as on a phone. */
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 358 }}>
        <Story />
      </div>
    ),
  ],
};
