import { Button, EmptyState } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

/** Storybook has no illustrations, so this stand-in fills the 280 × 180 slot. */
const artwork =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 180"><ellipse cx="140" cy="150" rx="120" ry="16" fill="#efecf3"/><rect x="92" y="40" width="96" height="96" rx="16" fill="#c4c86a"/><circle cx="140" cy="88" r="22" fill="#fff"/></svg>',
  );

const meta = {
  title: 'Patterns/Empty state',
  component: EmptyState,
  parameters: { layout: 'padded' },
  args: {
    title: 'We can customise this trip for you',
    message: "Tell us where you want to go and we'll see what we can shape.",
    illustration: artwork,
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAction: Story = {
  name: 'With action',
  args: { action: <Button>Ask us about this destination</Button> },
};

export const NoIllustration: Story = {
  name: 'No illustration',
  args: { illustration: undefined, action: <Button>Find a trip</Button> },
};

/** Resize the viewport: the title and message drop a style at 1024 and 744. */
export const TitleOnly: Story = {
  name: 'Title only',
  args: { title: 'No bookings yet', message: undefined, illustration: undefined },
};
