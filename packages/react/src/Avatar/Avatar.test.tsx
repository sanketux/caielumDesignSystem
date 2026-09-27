import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Avatar, initialsOf, type AvatarSize } from './Avatar';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('initialsOf', () => {
  it.each([
    ['Sanket Patil', 'SP'],
    ['Asha', 'A'],
    ['  meera  anand  rao ', 'MR'],
    ['(Ravi) Kumar', 'RK'],
    ['Élodie Brun', 'ÉB'],
    ['', ''],
  ])('%j is %j', (name, initials) => {
    expect(initialsOf(name)).toBe(initials);
  });
});

describe('Avatar', () => {
  it('is an image named after the person, showing their initials', async () => {
    const { container } = render(<Avatar name="Sanket Patil" />);
    const avatar = screen.getByRole('img', { name: 'Sanket Patil' });
    expect(avatar.tagName).toBe('SPAN');
    expect(avatar.className).toBe('cai-avatar');
    const initials = avatar.querySelector('.cai-avatar__initials')!;
    expect(initials).toHaveTextContent('SP');
    expect(initials).toHaveAttribute('aria-hidden', 'true');
    expect(avatar.querySelector('img')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it.each<AvatarSize>(['md', 'lg'])('takes the %s size', (size) => {
    render(<Avatar name="Sanket Patil" size={size} />);
    expect(screen.getByRole('img')).toHaveClass('cai-avatar', `cai-avatar--${size}`);
  });

  it('shows given initials, two at most', () => {
    render(<Avatar name="Caielum Travel" initials="CTX" />);
    expect(screen.getByRole('img')).toHaveTextContent(/^CT$/);
  });

  it('lays a photo over the initials, hidden from screen readers', async () => {
    const { container } = render(<Avatar name="Sanket Patil" src="/sanket.jpg" size="lg" />);
    const avatar = screen.getByRole('img', { name: 'Sanket Patil' });
    const photo = avatar.querySelector('img')!;
    expect(photo).toHaveClass('cai-avatar__image');
    expect(photo).toHaveAttribute('src', '/sanket.jpg');
    expect(photo).toHaveAttribute('alt', '');
    expect(photo.previousElementSibling).toHaveClass('cai-avatar__initials');
    await expectNoAxeViolations(container);
  });

  it('drops a photo that fails, and tries a new one', () => {
    const { container, rerender } = render(<Avatar name="Sanket Patil" src="/missing.jpg" />);
    fireEvent.error(container.querySelector('img')!);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('img')).toHaveTextContent('SP');

    rerender(<Avatar name="Sanket Patil" src="/sanket.jpg" />);
    expect(container.querySelector('img')).toHaveAttribute('src', '/sanket.jpg');
  });

  it('is hidden from screen readers when decorative', async () => {
    const { container } = render(
      <p>
        <Avatar name="Sanket Patil" decorative /> Sanket Patil
      </p>,
    );
    const avatar = container.querySelector('.cai-avatar')!;
    expect(avatar).toHaveAttribute('aria-hidden', 'true');
    expect(avatar).not.toHaveAttribute('role');
    expect(avatar).not.toHaveAttribute('aria-label');
    expect(screen.queryByRole('img')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('passes other props through and forwards the ref', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Avatar
        ref={ref}
        name="Sanket Patil"
        className="mine"
        aria-label="Sanket Patil, your trip manager"
        data-x="1"
      />,
    );
    expect(ref.current).toHaveClass('cai-avatar', 'mine');
    expect(ref.current).toHaveAttribute('aria-label', 'Sanket Patil, your trip manager');
    expect(ref.current).toHaveAttribute('data-x', '1');
  });
});
