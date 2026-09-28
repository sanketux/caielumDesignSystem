import { BottomSheet, Button, Checkbox, Radio, type BottomSheetProps } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const tiers = ['Standard', 'Deluxe', 'Luxury'];
const regions = [
  'Kashmir',
  'Ladakh',
  'Himachal Pradesh',
  'Uttarakhand',
  'Rajasthan',
  'Gujarat',
  'Goa',
  'Kerala',
  'Karnataka',
  'Tamil Nadu',
  'Sikkim',
  'Meghalaya',
  'Andaman Islands',
];

type SheetOptions = Omit<BottomSheetProps, 'open' | 'onClose' | 'children' | 'title'> & {
  title?: string;
};

/** A trigger and its sheet. Set the viewport to a phone to see it as people will. */
function Demo({ content = 'tiers', ...options }: SheetOptions & { content?: 'tiers' | 'regions' }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button intent="secondary" onClick={() => setOpen(true)}>
        Open the sheet
      </Button>
      <BottomSheet
        title="Choose your tier"
        subtitle="Every tier is a full trip. The difference is where you stay."
        footer={
          <Button size="lg" onClick={() => setOpen(false)}>
            Apply
          </Button>
        }
        {...options}
        open={open}
        onClose={() => setOpen(false)}
      >
        {content === 'tiers' ? (
          <div className="cai-bottom-sheet__inset" role="radiogroup" aria-label="Tier">
            {tiers.map((tier) => (
              <Radio key={tier} label={tier} name="tier" defaultChecked={tier === 'Deluxe'} />
            ))}
          </div>
        ) : (
          <div className="cai-bottom-sheet__inset" role="group" aria-label="Regions">
            {regions.map((region) => (
              <Checkbox key={region} label={region} name="regions" />
            ))}
          </div>
        )}
      </BottomSheet>
    </>
  );
}

const meta: Meta = {
  title: 'Components/Bottom sheet',
  component: BottomSheet,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

/** Drag it down by the grabber or the header, tap the backdrop, or press Escape. */
export const Compact: Story = { render: () => <Demo /> };

/** The list scrolls between the header and the footer; a hairline shows once it moves. */
export const Tall: Story = {
  render: () => (
    <Demo
      size="tall"
      title="Regions"
      subtitle="Pick as many as you like."
      content="regions"
      footer={<Button size="lg">Show 24 trips</Button>}
    />
  ),
};

export const HeaderOff: Story = {
  name: 'Header off',
  render: () => <Demo size="tall" content="regions" hideHeader />,
};

export const CloseShown: Story = {
  name: 'Close shown',
  render: () => <Demo showClose />,
};

export const NoGrabber: Story = {
  name: 'No grabber',
  render: () => <Demo showGrabber={false} footer={undefined} />,
};

/** onClose says why, so a sheet with unsaved changes can ask first. */
export const ConfirmFirst: Story = {
  name: 'Confirm before closing',
  render: function ConfirmFirst() {
    const [open, setOpen] = useState(false);
    const [asking, setAsking] = useState(false);
    return (
      <>
        <Button intent="secondary" onClick={() => setOpen(true)}>
          Open the sheet
        </Button>
        <BottomSheet
          open={open}
          onClose={() => setAsking(true)}
          title="Travellers"
          subtitle="Changes are kept only when you apply them."
          showClose
          footer={
            asking ? (
              <>
                <Button
                  size="lg"
                  intent="destructive"
                  onClick={() => {
                    setOpen(false);
                    setAsking(false);
                  }}
                >
                  Discard changes
                </Button>
                <Button size="lg" intent="secondary" onClick={() => setAsking(false)}>
                  Keep editing
                </Button>
              </>
            ) : (
              <Button size="lg" onClick={() => setOpen(false)}>
                Apply
              </Button>
            )
          }
        >
          <div className="cai-bottom-sheet__inset">
            <Checkbox label="Travelling with children" />
            <Checkbox label="Travelling with a pet" />
          </div>
        </BottomSheet>
      </>
    );
  },
};
