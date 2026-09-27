import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl, type SegmentedOption } from './SegmentedControl';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const tiers: SegmentedOption[] = [
  { value: 'standard', label: 'Standard', sublabel: '₹22,400' },
  { value: 'deluxe', label: 'Deluxe', sublabel: '₹28,600' },
  { value: 'premium', label: 'Premium', sublabel: '₹36,900' },
  { value: 'luxury', label: 'Luxury', sublabel: '₹52,200' },
];

describe('SegmentedControl', () => {
  it('is a group of native radios, each named by its label and price', async () => {
    const { container } = render(
      <SegmentedControl label="Hotel tier" options={tiers} defaultValue="standard" />,
    );
    const group = screen.getByRole('radiogroup', { name: 'Hotel tier' });
    expect(group).toHaveClass('cai-segmented');
    expect(group.firstElementChild).toHaveClass('cai-segmented__track');
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(4);
    expect(screen.getByRole('radio', { name: 'Standard ₹22,400' })).toBeChecked();
    // One group: every radio shares the made-up name.
    expect(new Set(radios.map((r) => r.getAttribute('name'))).size).toBe(1);
    await expectNoAxeViolations(container);
  });

  it('chooses by click, and by arrow keys as one Tab stop', async () => {
    const onChange = vi.fn();
    render(
      <>
        <SegmentedControl
          label="Hotel tier"
          options={tiers}
          defaultValue="standard"
          onChange={onChange}
        />
        <button type="button">Next</button>
      </>,
    );
    await userEvent.click(screen.getByText('Premium'));
    expect(screen.getByRole('radio', { name: /Premium/ })).toBeChecked();
    expect(onChange).toHaveBeenLastCalledWith('premium');
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Luxury/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Luxury/ })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('can be controlled', async () => {
    function Controlled() {
      const [tier, setTier] = useState('deluxe');
      return (
        <>
          <SegmentedControl label="Hotel tier" options={tiers} value={tier} onChange={setTier} />
          <output>{tier}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByRole('radio', { name: /Deluxe/ })).toBeChecked();
    await userEvent.click(screen.getByText('Standard'));
    expect(screen.getByRole('status')).toHaveTextContent('standard');
    expect(screen.getByRole('radio', { name: /Deluxe/ })).not.toBeChecked();
  });

  it('shows options with no sublabel, such as dates', () => {
    render(
      <SegmentedControl
        label="Dates"
        options={[
          { value: 'flexible', label: 'Flexible' },
          { value: 'fixed', label: 'Fixed dates' },
        ]}
      />,
    );
    expect(document.querySelector('.cai-segmented__sublabel')).toBeNull();
    expect(screen.getByRole('radio', { name: 'Flexible' })).not.toBeChecked();
  });

  it('skips a disabled option, and disables them all with disabled', async () => {
    const { unmount } = render(
      <SegmentedControl
        label="Hotel tier"
        options={tiers.map((t) => (t.value === 'luxury' ? { ...t, disabled: true } : t))}
        defaultValue="premium"
      />,
    );
    await userEvent.click(screen.getByText('Luxury'));
    expect(screen.getByRole('radio', { name: /Premium/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Luxury/ })).toBeDisabled();
    unmount();
    render(
      <SegmentedControl label="Hotel tier" options={tiers} disabled defaultValue="standard" />,
    );
    screen.getAllByRole('radio').forEach((r) => expect(r).toBeDisabled());
    expect(screen.getByRole('radio', { name: /Standard/ })).toBeChecked();
  });

  it('submits the chosen value with a form, and can be required', () => {
    render(
      <form data-testid="form">
        <SegmentedControl label="Hotel tier" name="tier" options={tiers} required />
      </form>,
    );
    const form = screen.getByTestId('form') as HTMLFormElement;
    expect(new FormData(form).get('tier')).toBeNull();
    expect(form.checkValidity()).toBe(false);
    screen.getByRole('radio', { name: /Deluxe/ }).click();
    expect(new FormData(form).get('tier')).toBe('deluxe');
    expect(form.checkValidity()).toBe(true);
  });

  it('forwards the ref and extra props to the wrapper', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SegmentedControl
        ref={ref}
        label="Hotel tier"
        options={tiers}
        className="extra"
        id="tier"
        aria-describedby="tier-note"
      />,
    );
    expect(ref.current).toBe(screen.getByRole('radiogroup'));
    expect(ref.current).toHaveClass('cai-segmented', 'extra');
    expect(ref.current).toHaveAttribute('id', 'tier');
    expect(ref.current).toHaveAttribute('aria-describedby', 'tier-note');
  });
});
