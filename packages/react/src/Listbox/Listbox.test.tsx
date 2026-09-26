import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Listbox, type ListboxOption } from './Listbox';
import { nextEnabled, typeaheadMatch } from './navigation';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const places: ListboxOption[] = [
  { value: 'kashmir', label: 'Kashmir', meta: '8 packages' },
  { value: 'karnataka', label: 'Karnataka', meta: '6 packages' },
  { value: 'kanyakumari', label: 'Kanyakumari', meta: '3 packages', disabled: true },
  { value: 'kaziranga', label: 'Kaziranga', meta: '2 packages' },
  { value: 'goa', label: 'Goa', meta: '4 packages' },
];

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const option = (name: string) => screen.getByRole('option', { name: new RegExp(`^${name}`) });

describe('Listbox', () => {
  it('is a labelled list of options, with a check on the chosen one', async () => {
    const { container } = render(
      <Listbox label="Destinations" options={places} defaultValue="kashmir" />,
    );
    const list = screen.getByRole('listbox', { name: 'Destinations' });
    expect(list).toHaveClass('cai-listbox__list');
    expect(container.firstElementChild).toHaveClass('cai-listbox');
    expect(screen.getAllByRole('option')).toHaveLength(5);
    expect(option('Kashmir')).toHaveAttribute('aria-selected', 'true');
    expect(option('Kashmir')).toHaveClass('cai-option', 'cai-option--check');
    expect(option('Kashmir').querySelector('.cai-option__check')).not.toBeNull();
    expect(option('Karnataka').querySelector('.cai-option__check')).toBeNull();
    expect(option('Kashmir').querySelector('.cai-option__meta')).toHaveTextContent('8 packages');
    expect(option('Kanyakumari')).toHaveAttribute('aria-disabled', 'true');
    await expectNoAxeViolations(container);
  });

  it('picks with a click, but not a disabled option', async () => {
    const onChange = vi.fn();
    render(<Listbox label="Destinations" options={places} onChange={onChange} />);
    await userEvent.click(option('Goa'));
    expect(onChange).toHaveBeenLastCalledWith('goa');
    expect(option('Goa')).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(option('Kanyakumari'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('moves the highlight with the keyboard, skipping disabled options, and picks with Enter', async () => {
    const onChange = vi.fn();
    render(
      <Listbox
        label="Destinations"
        options={places}
        defaultValue="karnataka"
        onChange={onChange}
      />,
    );
    const list = screen.getByRole('listbox');
    await userEvent.tab();
    expect(list).toHaveFocus();
    // The highlight starts on the chosen option.
    expect(list).toHaveAttribute('aria-activedescendant', option('Karnataka').id);
    expect(option('Karnataka')).toHaveClass('cai-option--active');
    await userEvent.keyboard('{ArrowDown}');
    expect(list).toHaveAttribute('aria-activedescendant', option('Kaziranga').id);
    await userEvent.keyboard('{End}');
    expect(list).toHaveAttribute('aria-activedescendant', option('Goa').id);
    await userEvent.keyboard('{ArrowDown}'); // Stops at the end.
    expect(list).toHaveAttribute('aria-activedescendant', option('Goa').id);
    await userEvent.keyboard('{Home}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('kashmir');
    expect(option('Karnataka')).toHaveAttribute('aria-selected', 'false');
  });

  it('jumps to an option by typing its first letters', async () => {
    render(<Listbox label="Destinations" options={places} />);
    const list = screen.getByRole('listbox');
    await userEvent.tab();
    await userEvent.keyboard('g');
    expect(list).toHaveAttribute('aria-activedescendant', option('Goa').id);
    await pause(600); // A pause starts a new word.
    await userEvent.keyboard('k');
    expect(list).toHaveAttribute('aria-activedescendant', option('Kashmir').id);
    await userEvent.keyboard('k'); // The same letter again moves to the next match.
    expect(list).toHaveAttribute('aria-activedescendant', option('Karnataka').id);
    await pause(600);
    await userEvent.keyboard('kaz'); // More letters narrow the match.
    expect(list).toHaveAttribute('aria-activedescendant', option('Kaziranga').id);
  });

  it('shows radios in Single radio mode', async () => {
    const { container } = render(
      <Listbox
        label="Tier"
        mode="single-radio"
        defaultValue="deluxe"
        options={[
          { value: 'standard', label: 'Standard' },
          { value: 'deluxe', label: 'Deluxe' },
        ]}
      />,
    );
    expect(option('Deluxe')).toHaveClass('cai-option--radio');
    expect(option('Deluxe').querySelector('.cai-option__control')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    // The system's Radio control, checked on the chosen row only.
    expect(option('Deluxe').querySelector('.cai-radio__control')).toHaveClass(
      'cai-radio__control--checked',
    );
    expect(option('Standard').querySelector('.cai-radio__control')).not.toHaveClass(
      'cai-radio__control--checked',
    );
    expect(option('Deluxe').querySelector('.cai-option__check')).toBeNull();
    expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-multiselectable');
    await expectNoAxeViolations(container);
  });

  it('picks several in Multi mode, toggling with Space', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <Listbox
        label="Trip type"
        mode="multi"
        defaultValue={['honeymoon']}
        onChange={onChange}
        options={[
          { value: 'honeymoon', label: 'Honeymoon' },
          { value: 'leisure', label: 'Leisure' },
          { value: 'adventure', label: 'Adventure' },
        ]}
      />,
    );
    const list = screen.getByRole('listbox');
    expect(list).toHaveAttribute('aria-multiselectable', 'true');
    expect(option('Leisure')).toHaveClass('cai-option--checkbox');
    // The system's Checkbox control, with the Figma mark.
    const box = option('Honeymoon').querySelector('.cai-checkbox__control');
    expect(box).toHaveClass('cai-checkbox__control--checked');
    expect(box?.querySelector('.cai-checkbox__mark path')).toHaveAttribute('d', 'M6 10l3 3 5-6');
    expect(option('Leisure').querySelector('.cai-checkbox__control')).not.toHaveClass(
      'cai-checkbox__control--checked',
    );
    await userEvent.click(option('Leisure'));
    expect(onChange).toHaveBeenLastCalledWith(['honeymoon', 'leisure']);
    await userEvent.keyboard('{Home} ');
    expect(onChange).toHaveBeenLastCalledWith(['leisure']);
    expect(option('Honeymoon')).toHaveAttribute('aria-selected', 'false');
    await expectNoAxeViolations(container);
  });

  it('can be controlled', async () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>('goa');
      return (
        <>
          <Listbox label="Destinations" options={places} value={value} onChange={setValue} />
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.click(option('Kaziranga'));
    expect(screen.getByRole('status')).toHaveTextContent('kaziranga');
    expect(option('Goa')).toHaveAttribute('aria-selected', 'false');
  });

  it('lets a field drive it without taking focus', async () => {
    const onChange = vi.fn();
    render(
      <>
        <button type="button">Field</button>
        <Listbox
          label="Destinations"
          options={places}
          focusable={false}
          activeValue="goa"
          onChange={onChange}
        />
      </>,
    );
    const field = screen.getByRole('button', { name: 'Field' });
    field.focus();
    const list = screen.getByRole('listbox');
    expect(list).toHaveAttribute('tabindex', '-1');
    expect(list).not.toHaveAttribute('aria-activedescendant');
    expect(option('Goa')).toHaveClass('cai-option--active');
    await userEvent.click(option('Kashmir'));
    expect(onChange).toHaveBeenLastCalledWith('kashmir');
    expect(field).toHaveFocus();
  });

  it('says so when there are no options', async () => {
    const { container } = render(
      <Listbox label="Destinations" options={[]} emptyHint="Try a different spelling or place" />,
    );
    expect(container.firstElementChild).toHaveClass('cai-listbox--empty');
    expect(screen.getByRole('status')).toHaveTextContent('No matches');
    expect(screen.getByText('Try a different spelling or place')).toHaveClass(
      'cai-listbox__empty-hint',
    );
    expect(screen.queryByRole('listbox')).toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe('list navigation', () => {
  const list = [
    { value: 'a', text: 'Alpha' },
    { value: 'b', text: 'Bravo', disabled: true },
    { value: 'c', text: 'Charlie' },
    { value: 'd', text: 'Carmel' },
  ];

  it('skips disabled options and stops at the ends', () => {
    expect(nextEnabled(list, 'a', 1)).toBe('c');
    expect(nextEnabled(list, 'c', -1)).toBe('a');
    expect(nextEnabled(list, 'd', 1)).toBe('d');
    expect(nextEnabled(list, null, 1)).toBe('a');
  });

  it('matches typed letters, cycling on a repeated letter', () => {
    expect(typeaheadMatch(list, 'a', 'c')).toBe('c');
    expect(typeaheadMatch(list, 'c', 'c')).toBe('d');
    expect(typeaheadMatch(list, 'c', 'cc')).toBe('d');
    expect(typeaheadMatch(list, 'a', 'car')).toBe('d');
    expect(typeaheadMatch(list, 'a', 'b')).toBeNull();
  });
});
