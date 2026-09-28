import { Button, Dialog, Radio, type DialogProps } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';

const tiers = ['Standard', 'Deluxe', 'Luxury'];

type DialogOptions = Omit<DialogProps, 'open' | 'onClose' | 'title'> & { title?: string };

/** A trigger and its dialog. The safe choice, Keep going, is focused on open. */
function Demo(options: DialogOptions) {
  const [open, setOpen] = useState(false);
  const keepGoing = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button intent="secondary" onClick={() => setOpen(true)}>
        Open the dialog
      </Button>
      <Dialog
        title="Leave building your personalised trip?"
        subtitle="Your answers won't be saved. You'd start again from the first question."
        alert
        initialFocus={keepGoing}
        footer={
          <>
            <Button intent="secondary" onClick={() => setOpen(false)}>
              Leave
            </Button>
            <Button ref={keepGoing} onClick={() => setOpen(false)}>
              Keep going
            </Button>
          </>
        }
        {...options}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

const meta: Meta = {
  title: 'Components/Dialog',
  component: Dialog,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

/** The confirmation from Figma. Press Escape to close; a click on the backdrop does nothing. */
export const Confirmation: Story = { render: () => <Demo /> };

export const CloseShown: Story = {
  name: 'Close shown',
  render: () => <Demo showClose alert={false} />,
};

/** md, with a body: a short task. */
export const ShortTask: Story = {
  name: 'Short task',
  render: () => (
    <Demo
      size="md"
      title="Change your hotel tier"
      subtitle="Every tier is a full trip. The difference is where you stay."
      alert={false}
      showClose
    >
      <div role="radiogroup" aria-label="Tier" style={{ display: 'grid', gap: 4 }}>
        {tiers.map((tier) => (
          <Radio key={tier} label={tier} name="tier" defaultChecked={tier === 'Deluxe'} />
        ))}
      </div>
    </Demo>
  ),
};

/** lg, with more text than fits: the body scrolls, with hairlines while text is hidden. */
export const LongContent: Story = {
  name: 'Long content',
  render: () => (
    <Demo size="lg" title="Cancellation policy" subtitle={undefined} alert={false} showClose>
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i}>
          Cancel up to 45 days before you travel and we refund everything but the 10% booking
          deposit. Hotels, trains and permits booked for you cannot always be undone.
        </p>
      ))}
    </Demo>
  ),
};
