import { Scrim } from '@sanketux/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';

const meta = {
  title: 'Components/Scrim',
  component: Scrim,
  parameters: { layout: 'fullscreen' },
  args: { open: true },
  render: (args) => (
    <>
      <p style={{ padding: 24 }}>The page behind, dimmed but legible.</p>
      <Scrim {...args} />
    </>
  ),
} satisfies Meta<typeof Scrim>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Showing: Story = {};

/** A button opens a panel over the scrim; a click on the scrim or Escape closes it. */
export const BehindAPanel: Story = {
  name: 'Behind a panel',
  render: function BehindAPanel() {
    const [open, setOpen] = useState(false);
    useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false);
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }, []);
    return (
      <div style={{ padding: 24 }}>
        <button type="button" onClick={() => setOpen(true)}>
          Filters
        </button>
        <Scrim open={open} onDismiss={() => setOpen(false)} />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
          hidden={!open}
          style={{
            position: 'fixed',
            insetBlock: 0,
            insetInlineEnd: 0,
            zIndex: 101,
            width: 280,
            padding: 16,
            background: '#fff',
          }}
        >
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </aside>
      </div>
    );
  },
};
