import { CaielumIcons } from '@sanketux/react';
import { ArrowRight, Heart, Plus, SealCheck, Trash } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const glyphs = {
  arrow: <ArrowRight />,
  plus: <Plus />,
  heart: <Heart />,
  trash: <Trash />,
  verified: <SealCheck />,
};

const meta = {
  title: 'Components/CaielumIcons',
  component: CaielumIcons,
  args: { glyph: glyphs.arrow, size: 'xs' },
  argTypes: {
    glyph: { control: 'select', options: Object.keys(glyphs), mapping: glyphs },
    size: {
      control: 'inline-radio',
      options: ['xs', 'sm', 'md', 'lg'],
      table: { defaultValue: { summary: 'xs' } },
    },
    label: { control: 'text' },
  },
} satisfies Meta<typeof CaielumIcons>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'end', gap: 24 }}>
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <CaielumIcons
          key={size}
          {...args}
          size={size}
          style={{ outline: '1px dashed var(--cai-color-neutral-400)' }}
        />
      ))}
    </div>
  ),
};

export const TakesTheTextColour: Story = {
  render: (args) => (
    <p
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        color: 'var(--cai-color-status-positive-800)',
      }}
    >
      <CaielumIcons {...args} size="sm" glyph={glyphs.verified} />
      Booking confirmed
    </p>
  ),
};

export const Meaningful: Story = {
  name: 'Standing alone, with a label',
  args: { size: 'md', glyph: glyphs.verified, label: 'Verified host' },
};
