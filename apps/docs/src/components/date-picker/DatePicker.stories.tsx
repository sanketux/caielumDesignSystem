import { DatePicker } from '@caielum/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

// The Figma demo month: today is 8 September 2026 and bookings open 15 days ahead.
const note = 'We take bookings from 23 Sep - 15 days ahead, so the trip is planned properly.';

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
    disabled: false,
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

export const FlexibleDates: Story = {
  name: 'Disabled (flexible dates)',
  args: {
    disabled: true,
    rangeLabel: 'Flexible dates',
    note: "You've chosen flexible dates. We'll suggest the best departure and confirm it with you.",
  },
};

export const DualSideBySide: Story = {
  name: 'Two months, side by side',
  args: {
    months: 2,
    layout: 'side-by-side',
    defaultValue: { start: '2026-09-25', end: '2026-10-02' },
  },
};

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
