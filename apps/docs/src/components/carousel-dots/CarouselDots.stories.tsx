import { CarouselDots } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

// The dots are white and light grey, drawn for a photo, so every story sets them on a dark ground.
const meta = {
  title: 'Components/Carousel dots',
  component: CarouselDots,
  parameters: { layout: 'centered' },
  args: { active: 2 },
  argTypes: { active: { control: { type: 'range', min: 1, max: 6, step: 1 } } },
  decorators: [
    (Story) => (
      <div style={{ padding: 24, borderRadius: 12, background: 'var(--cai-surface-bg-inverse)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CarouselDots>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const First: Story = { args: { active: 1 } };
export const Last: Story = { args: { active: 6 } };

/** Another count, with the position in the gallery's own words. */
export const FourPhotos: Story = {
  name: 'Four photos',
  args: { active: 3, count: 4, label: 'Photo 3 of 4' },
};

/** The arrows move the gallery; the active dot stretches as the last one shrinks. */
export const MovingBetweenSlides: Story = {
  name: 'Moving between slides',
  render: function MovingBetweenSlides(args) {
    const [slide, setSlide] = useState(2);
    return (
      <div style={{ display: 'grid', gap: 16, justifyItems: 'center' }}>
        <CarouselDots {...args} active={slide} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" disabled={slide === 1} onClick={() => setSlide(slide - 1)}>
            Previous
          </button>
          <button type="button" disabled={slide === 6} onClick={() => setSlide(slide + 1)}>
            Next
          </button>
        </div>
      </div>
    );
  },
};
