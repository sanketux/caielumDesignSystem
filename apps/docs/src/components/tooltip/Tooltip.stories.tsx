import { IconButton, Tooltip } from '@sanketux/react';
import { Info } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: { layout: 'centered' },
  decorators: [(Story) => <div style={{ padding: 72 }}>{Story()}</div>],
  args: {
    label: 'Same category or better',
    placement: 'top',
    children: (
      <IconButton intent="tertiary" size="sm" icon={<Info />} aria-label="About ‘or similar’" />
    ),
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Rest the pointer on the button, or Tab to it. Escape hides it. */
export const Top: Story = {};
export const Bottom: Story = { args: { placement: 'bottom' } };
export const Left: Story = { args: { placement: 'left' } };
export const Right: Story = { args: { placement: 'right' } };

/** Past 240 wide it wraps. Longer than this belongs on the page. */
export const Wrapping: Story = {
  args: { label: 'Same category or better, confirmed by the hotel seven days before you travel.' },
};
