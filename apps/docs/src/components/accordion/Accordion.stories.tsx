import { Accordion } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const faq = [
  {
    id: 'included',
    title: 'What is included in the price?',
    body: 'Accommodation as per your selected tier, meals shown in the day plan, all transfers and sightseeing by private vehicle, driver allowance, toll and parking.',
  },
  {
    id: 'excluded',
    title: 'What is not included?',
    body: 'Flights and trains to the start of the trip, entry tickets, camera fees, tips and anything personal.',
  },
  {
    id: 'change',
    title: 'Can I change the plan after booking?',
    body: 'Yes. Your trip manager can move days, swap hotels within the tier or add a night, up to 15 days before you travel.',
  },
];

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  parameters: { layout: 'padded' },
  args: { title: faq[0]!.title, children: faq[0]!.body, defaultOpen: false },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 560 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click the title, or Tab to it and press Enter. The content animates its height. */
export const Collapsed: Story = {};

export const Expanded: Story = { args: { defaultOpen: true } };

/** Sections open and close on their own. */
export const Faq: Story = {
  name: 'FAQ',
  render: () => (
    <div style={{ display: 'grid', gap: 8 }}>
      {faq.map((item, i) => (
        <Accordion key={item.id} title={item.title} defaultOpen={i === 0}>
          {item.body}
        </Accordion>
      ))}
    </div>
  ),
};

/** Opening one closes the others. */
export const OneAtATime: Story = {
  name: 'One at a time',
  render: function OneAtATime() {
    const [open, setOpen] = useState<string | null>('included');
    return (
      <div style={{ display: 'grid', gap: 8 }}>
        {faq.map((item) => (
          <Accordion
            key={item.id}
            title={item.title}
            open={open === item.id}
            onOpenChange={(next) => setOpen(next ? item.id : null)}
          >
            {item.body}
          </Accordion>
        ))}
      </div>
    );
  },
};
