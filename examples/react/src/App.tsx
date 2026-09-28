import { Button, IconButton } from '@sanketux/react';
import { useState, type FormEvent } from 'react';

const Heart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
);

export function App() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 1500);
  }

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: 'var(--cai-spacing-page-x)' }}>
      <h1
        className="cai-text-heading-lg-semibold"
        style={{ color: 'var(--cai-surface-text-brand)' }}
      >
        Kerala backwaters, 5 nights
      </h1>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 'var(--cai-spacing-12)' }}>
        <Button type="submit" loading={sending}>
          {sending ? 'Sending enquiry' : 'Send enquiry'}
        </Button>
        <Button intent="secondary" type="button">
          Save for later
        </Button>
        <IconButton intent="tertiary" icon={<Heart />} aria-label="Add to favourites" />
      </form>
      <p role="status" className="cai-text-body-sm-regular">
        {sent ? 'Enquiry sent. We will reply within a day.' : ''}
      </p>
    </main>
  );
}
