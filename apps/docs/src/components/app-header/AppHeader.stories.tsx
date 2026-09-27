import { AppHeader } from '@caielum/react';
import { List, MagnifyingGlass } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/App header',
  component: AppHeader,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Kerala backwaters',
    onBack: () => {},
    icons: [{ icon: <MagnifyingGlass />, label: 'Search', onClick: () => {} }],
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 390 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AppHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TitleAndActions: Story = {
  name: 'Title + Actions',
  args: { action: { label: 'Share', onClick: () => {} } },
};
export const TitleAndIcon: Story = { name: 'Title + Icon' };
export const LogoAndIcon: Story = {
  name: 'Logo + Icon',
  args: {
    logo: <img src="./brand/caielum-mark-64.png" width={44} height={44} alt="Caielum" />,
    icons: [
      { icon: <MagnifyingGlass />, label: 'Search', onClick: () => {} },
      { icon: <List />, label: 'Menu', onClick: () => {} },
    ],
  },
};
export const LongTitle: Story = {
  name: 'Long title',
  args: {
    title: 'Kerala backwaters and the Western Ghats, 9 nights',
    action: { label: 'Share', onClick: () => {} },
  },
};
export const Elevated: Story = { args: { elevated: true } };
