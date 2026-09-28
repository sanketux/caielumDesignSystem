import { Avatar } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  parameters: { layout: 'centered' },
  args: { name: 'Sanket Patil', size: 'sm' },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Initials: Story = {};
export const Medium: Story = { args: { size: 'md' } };
export const Large: Story = { args: { size: 'lg' } };

/** A photo covers the initials. Storybook has no photos, so this one is drawn inline. */
export const Photo: Story = {
  args: {
    size: 'lg',
    name: 'Asha Menon',
    src:
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#f3d9c4"/><circle cx="32" cy="26" r="12" fill="#b9785a"/><path d="M8 64c2-14 12-22 24-22s22 8 24 22z" fill="#2f6f73"/></svg>',
      ),
  },
};

/** The photo is not found, so it is removed and the initials show. */
export const PhotoFails: Story = {
  name: 'Photo fails',
  args: { size: 'lg', name: 'Asha Menon', src: '/not-found.jpg' },
};

export const AllSizes: Story = {
  name: 'All sizes',
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Avatar name="Sanket Patil" />
      <Avatar name="Sanket Patil" size="md" />
      <Avatar name="Sanket Patil" size="lg" />
    </div>
  ),
};

/** The name is written beside it, so screen readers skip the avatar. */
export const BesideAName: Story = {
  name: 'Beside a name',
  render: () => (
    <p style={{ display: 'flex', gap: 12, alignItems: 'center', margin: 0 }}>
      <Avatar name="Meera Rao" size="md" decorative />
      Meera Rao
    </p>
  ),
};
