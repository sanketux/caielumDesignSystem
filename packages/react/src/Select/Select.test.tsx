import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { ListboxOption } from '../Listbox';
import { Select } from './Select';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

// jsdom hides popovers but cannot show them, and has the dialog element but not its methods;
// the bottom sheet needs them on phones.
beforeAll(() => {
  const style = document.createElement('style');
  style.textContent = '[popover]:not(:popover-open) { display: block !important; }';
  document.head.append(style);
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
});

/** jsdom has no matchMedia, as on a server, so the select starts in its phone layout. */
function setWide() {
  window.matchMedia = ((media: string) => ({
    matches: true,
    media,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  delete (window as { matchMedia?: unknown }).matchMedia;
});

const tiers: ListboxOption[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'luxury', label: 'Luxury', disabled: true },
  { value: 'premium', label: 'Premium' },
];

const field = () => screen.getByRole('combobox');
const option = (name: string) => screen.getByRole('option', { name: new RegExp(`^${name}`) });

describe('Select', () => {
  it('is a combobox named by its label, showing the placeholder until something is picked', async () => {
    setWide();
    const { container } = render(
      <Select label="Tier" options={tiers} required helperText="Every tier is a full trip." />,
    );
    expect(field()).toHaveAccessibleName('Tier');
    expect(field()).toHaveClass('cai-select__field');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(field()).toHaveAttribute('aria-haspopup', 'listbox');
    expect(field()).toHaveAttribute('aria-required', 'true');
    expect(field()).toHaveAccessibleDescription('Every tier is a full trip.');
    expect(field()).toHaveTextContent('Select');
    expect(field().querySelector('.cai-select__value')).toHaveClass(
      'cai-select__value--placeholder',
    );
    expect(container.firstElementChild).toHaveClass('cai-input-field', 'cai-select');
    expect(container.querySelector('.cai-input-field__required')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await expectNoAxeViolations(container);
  });

  it('puts the label inside the field with Inset', async () => {
    setWide();
    const { container } = render(
      <Select label="Tier" labelPosition="inset" options={tiers} defaultValue="deluxe" />,
    );
    expect(container.firstElementChild).toHaveClass('cai-select--inset');
    expect(
      container.querySelector('.cai-select__control .cai-select__inset-label'),
    ).toHaveTextContent('Tier');
    expect(container.querySelector('.cai-input-field__label')).toBeNull();
    expect(field()).toHaveAccessibleName('Tier');
    expect(field()).toHaveTextContent('Deluxe');
    await expectNoAxeViolations(container);
  });

  it('opens under the field and picks with a click, keeping focus on the field', async () => {
    setWide();
    const onChange = vi.fn();
    render(<Select label="Tier" options={tiers} onChange={onChange} />);
    await userEvent.click(field());
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox', { name: 'Tier' })).toBeInTheDocument();
    // The first option that can be picked is highlighted, and the field points at it.
    expect(field()).toHaveAttribute('aria-activedescendant', option('Standard').id);
    await userEvent.click(option('Deluxe'));
    expect(onChange).toHaveBeenCalledWith('deluxe');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(field()).toHaveTextContent('Deluxe');
    expect(field()).toHaveFocus();
    // A disabled option cannot be picked.
    await userEvent.click(field());
    await userEvent.click(option('Luxury'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('follows the select-only combobox keyboard pattern', async () => {
    setWide();
    const onChange = vi.fn();
    render(<Select label="Tier" options={tiers} defaultValue="deluxe" onChange={onChange} />);
    await userEvent.tab();
    expect(field()).toHaveFocus();
    // Down opens on the chosen option.
    await userEvent.keyboard('{ArrowDown}');
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    expect(field()).toHaveAttribute('aria-activedescendant', option('Deluxe').id);
    // Down skips the disabled option.
    await userEvent.keyboard('{ArrowDown}');
    expect(field()).toHaveAttribute('aria-activedescendant', option('Premium').id);
    // Escape closes without changing anything.
    await userEvent.keyboard('{Escape}');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(field()).toHaveTextContent('Deluxe');
    // Home opens on the first option; Enter picks it.
    await userEvent.keyboard('{Home}');
    expect(field()).toHaveAttribute('aria-activedescendant', option('Standard').id);
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('standard');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    // Typing a letter opens on the match; Space picks it.
    await userEvent.keyboard('p');
    expect(field()).toHaveAttribute('aria-activedescendant', option('Premium').id);
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith('premium');
    // Tab keeps the highlighted option and moves on.
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await userEvent.tab();
    expect(onChange).toHaveBeenLastCalledWith('deluxe');
    expect(field()).not.toHaveFocus();
  });

  it('closes on a press outside, without changing the value', async () => {
    setWide();
    const onChange = vi.fn();
    render(
      <>
        <Select label="Tier" options={tiers} onChange={onChange} />
        <p>Outside</p>
      </>,
    );
    await userEvent.click(field());
    fireEvent.pointerDown(screen.getByText('Outside'));
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('opens in a bottom sheet on phones, titled by the label', async () => {
    const onChange = vi.fn();
    render(<Select label="Tier" options={tiers} onChange={onChange} />);
    expect(field()).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.click(field());
    const sheet = screen.getByRole('dialog', { name: 'Tier' });
    expect(sheet).toHaveClass('cai-bottom-sheet', 'cai-select__sheet');
    expect((sheet as HTMLDialogElement).open).toBe(true);
    // The list inside takes focus and the keyboard.
    const list = screen.getByRole('listbox', { name: 'Tier' });
    expect(list).toHaveFocus();
    expect(field()).not.toHaveAttribute('aria-activedescendant');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('deluxe');
    expect((sheet as HTMLDialogElement).open).toBe(false);
    expect(field()).toHaveTextContent('Deluxe');
  });

  it('shows an error in place of the helper text', async () => {
    setWide();
    const { container } = render(
      <Select
        label="Tier"
        options={tiers}
        helperText="Pick one"
        error="Choose a tier to continue"
      />,
    );
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription('Choose a tier to continue');
    expect(container.querySelector('.cai-input-field__message')).toHaveTextContent(
      'Choose a tier to continue',
    );
    await expectNoAxeViolations(container);
  });

  it('cannot open when disabled', async () => {
    setWide();
    render(<Select label="Tier" options={tiers} disabled defaultValue="deluxe" />);
    expect(field()).toBeDisabled();
    await userEvent.click(field());
    expect(field()).toHaveAttribute('aria-expanded', 'false');
  });

  it('submits its value with a form, and can be controlled', async () => {
    setWide();
    function Controlled() {
      const [tier, setTier] = useState<string | null>('standard');
      return (
        <form data-testid="form">
          <Select label="Tier" name="tier" options={tiers} value={tier} onChange={setTier} />
          <output>{tier}</output>
        </form>
      );
    }
    render(<Controlled />);
    const form = screen.getByTestId('form') as HTMLFormElement;
    expect(new FormData(form).get('tier')).toBe('standard');
    await userEvent.click(field());
    await userEvent.click(option('Premium'));
    expect(screen.getByRole('status')).toHaveTextContent('premium');
    expect(new FormData(form).get('tier')).toBe('premium');
  });

  it('forwards the ref to the field and builds its ids from its id', () => {
    setWide();
    const ref = createRef<HTMLButtonElement>();
    render(<Select ref={ref} id="tier" label="Tier" options={tiers} className="extra" />);
    expect(ref.current).toBe(field());
    expect(field()).toHaveAttribute('id', 'tier');
    expect(field()).toHaveAttribute('aria-labelledby', 'tier-label');
    expect(field()).toHaveAttribute('aria-controls', 'tier-listbox');
    expect(screen.getByRole('listbox', { hidden: true })).toHaveAttribute('id', 'tier-listbox');
    expect(field().closest('.cai-select')).toHaveClass('extra');
  });
});
