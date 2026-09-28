import { Badge } from '@sanketux/react';
import { Clock, Star, Tag } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  parameters: { layout: 'centered' },
  args: { intent: 'neutral', children: 'Label' },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = { args: { children: 'Draft' } };
export const Info: Story = { args: { intent: 'info', children: 'New' } };
export const Positive: Story = { args: { intent: 'positive', children: 'Confirmed' } };
export const Notice: Story = {
  args: { intent: 'notice', children: 'Payment due', icon: <Clock /> },
};
export const Promotional: Story = {
  args: { intent: 'promotional', children: 'Best seller', icon: <Star /> },
};

/** Past 200 wide the label ends in an ellipsis. It is a content problem to fix. */
export const Truncated: Story = {
  args: {
    intent: 'info',
    children: 'Free cancellation until 48 hours before the start of the trip',
  },
};

export const AllIntents: Story = {
  name: 'All intents',
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Badge>Draft</Badge>
      <Badge intent="info">New</Badge>
      <Badge intent="positive">Confirmed</Badge>
      <Badge intent="notice" icon={<Clock />}>
        Payment due
      </Badge>
      <Badge intent="promotional" icon={<Tag />}>
        20% off
      </Badge>
    </div>
  ),
};
