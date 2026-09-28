import { DatePicker } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

// The Figma demo month: today is 8 September 2026 and the earliest date is 23 September.
const note = 'You can pick dates from 23 Sep.';

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  parameters: { layout: 'padded' },
  args: {
    label: 'Travel dates',
    today: '2026-09-08',
    minDate: '2026-09-23',
    defaultMonth: '2026-09-01',
    note,
    months: 1,
  },
  argTypes: {
    months: { control: 'inline-radio', options: [1, 2] },
    layout: { control: 'inline-radio', options: ['auto', 'side-by-side', 'stacked'] },
    onChange: { action: 'changed' },
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Pick two dates. Try the arrow keys, Home, End, Page Up and Page Down. */
export const Playground: Story = {};

export const RangeSelected: Story = {
  name: 'Range selected',
  args: { defaultValue: { start: '2026-09-25', end: '2026-09-29' } },
};

export const DualSideBySide: Story = {
  name: 'Two months, side by side',
  args: {
    months: 2,
    layout: 'side-by-side',
    defaultValue: { start: '2026-09-25', end: '2026-10-02' },
  },
};

/** A list of months that scrolls, with no arrows. The phone layout. */
export const DualStacked: Story = {
  name: 'Two months, stacked',
  args: {
    months: 2,
    layout: 'stacked',
    defaultValue: { start: '2026-09-25', end: '2026-10-02' },
  },
};

export const AcrossAYear: Story = {
  name: 'Across a year',
  args: {
    months: 2,
    minDate: undefined,
    note: undefined,
    defaultMonth: '2026-12-01',
    defaultValue: { start: '2026-12-28', end: '2027-01-03' },
  },
};
