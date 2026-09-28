import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef, useState } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { ListboxOption } from '../Listbox';
import { Combobox } from './Combobox';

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

/** jsdom has no matchMedia, as on a server, so the combobox starts in its phone layout. */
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

const places: ListboxOption[] = [
  { value: 'kashmir', label: 'Kashmīr', meta: '8 packages' },
  { value: 'kerala', label: 'Kerala', meta: '12 packages' },
  { value: 'ladakh', label: 'Ladakh', disabled: true },
  { value: 'goa', label: 'Goa' },
  { value: 'sikkim', label: 'Sikkim' },
];

const field = () => screen.getByRole('combobox', { name: /Destination/ });
const option = (name: string) => screen.getByRole('option', { name: new RegExp(`^${name}`) });
const optionNames = () =>
  screen.queryAllByRole('option').map((o) => o.querySelector('.cai-option__label')?.textContent);

describe('Combobox, from tablet width', () => {
  it('is a text field with a list, named by its label and closed at first', async () => {
    setWide();
    const { container } = render(
      <Combobox label="Destination" options={places} placeholder="Search destinations" />,
    );
    const input = field();
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).toHaveAttribute('placeholder', 'Search destinations');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(container.querySelector('.cai-combobox .cai-input-field__control')).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  it('filters as people type, ignoring case and accents, and highlights the first match', async () => {
    setWide();
    const onInputChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <Combobox label="Destination" options={places} onInputChange={onInputChange} />,
    );
    await user.type(field(), 'K');
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    expect(optionNames()).toEqual(['Kashmīr', 'Kerala', 'Ladakh', 'Sikkim']);
    expect(field()).toHaveAttribute('aria-activedescendant', option('Kashmīr').id);
    expect(onInputChange).toHaveBeenLastCalledWith('K');

    await user.type(field(), 'ASHMIR');
    expect(optionNames()).toEqual(['Kashmīr']);
    await expectNoAxeViolations(container);
  });

  it('says how many options match once typing pauses', async () => {
    setWide();
    const user = userEvent.setup();
    render(<Combobox label="Destination" options={places} />);
    await user.type(field(), 'k');
    expect(screen.getByRole('status')).toHaveTextContent('');
    expect(await screen.findByText('4 options', {}, { timeout: 1500 })).toHaveAttribute(
      'role',
      'status',
    );
  });

  it('picks the highlighted option with Enter, shows its label and closes', async () => {
    setWide();
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Combobox label="Destination" options={places} onChange={onChange} name="dest" />);
    await user.type(field(), 'goa{Enter}');
    expect(onChange).toHaveBeenCalledWith('goa');
    expect(field()).toHaveValue('Goa');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('input[type="hidden"][name="dest"]')).toHaveValue('goa');
  });

  it('opens with ArrowDown, moves past disabled options and picks with a click', async () => {
    setWide();
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Combobox label="Destination" options={places} onChange={onChange} />);
    await user.click(field());
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    expect(field()).toHaveAttribute('aria-activedescendant', option('Kashmīr').id);
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(field()).toHaveAttribute('aria-activedescendant', option('Goa').id);
    await user.click(option('Sikkim'));
    expect(onChange).toHaveBeenCalledWith('sikkim');
    expect(field()).toHaveFocus();
  });

  it('selects the chosen label when the field is entered, so typing starts a new search', async () => {
    setWide();
    const user = userEvent.setup();
    render(<Combobox label="Destination" options={places} defaultValue="kerala" />);
    await user.click(field());
    const input = field() as HTMLInputElement;
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 'Kerala'.length]);
    await user.keyboard('go');
    expect(input).toHaveValue('go');
    expect(optionNames()).toEqual(['Goa']);
  });

  it('closes on the first Escape and clears on the second', async () => {
    setWide();
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Combobox label="Destination" options={places} defaultValue="kerala" onChange={onChange} />,
    );
    await user.click(field());
    await user.keyboard('{Escape}');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(field()).toHaveValue('Kerala');
    await user.keyboard('{Escape}');
    expect(field()).toHaveValue('');
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('only accepts an option: other text goes back to the choice on leaving, a typed label picks it', async () => {
    setWide();
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <>
        <Combobox label="Destination" options={places} defaultValue="goa" onChange={onChange} />
        <button type="button">Next</button>
      </>,
    );
    await user.clear(field());
    await user.type(field(), 'Atlantis');
    expect(screen.getByText('No matches')).toBeInTheDocument();
    await user.tab();
    expect(field()).toHaveValue('Goa');
    expect(onChange).not.toHaveBeenCalled();

    await user.clear(field());
    await user.type(field(), 'sikkim');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onChange).toHaveBeenCalledWith('sikkim');
    expect(field()).toHaveValue('Sikkim');
  });

  it('with allowCustomValue, offers the typed text and keeps it on leaving', async () => {
    setWide();
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <>
        <Combobox label="Destination" options={places} allowCustomValue onChange={onChange} />
        <button type="button">Next</button>
      </>,
    );
    await user.type(field(), 'Munnar');
    expect(option('Use “Munnar”')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('Munnar');
    expect(field()).toHaveValue('Munnar');

    await user.clear(field());
    await user.type(field(), 'Coorg');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onChange).toHaveBeenLastCalledWith('Coorg');
  });

  it('clears the field with its clear button, which Tab skips, and keeps focus in it', async () => {
    setWide();
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Combobox label="Destination" options={places} defaultValue="goa" onChange={onChange} />,
    );
    expect(screen.getByRole('button', { name: 'Clear' })).toHaveAttribute('tabindex', '-1');
    await user.click(field());
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
  });

  it('chooses several: the list stays open, choices show as chips, and chips remove them', async () => {
    setWide();
    function Several() {
      const [value, setValue] = useState<string[]>([]);
      return (
        <Combobox
          label="Destination"
          options={places}
          multiple
          value={value}
          onChange={setValue}
          name="dest"
        />
      );
    }
    const user = userEvent.setup();
    const { container } = render(<Several />);
    await user.type(field(), 'ker{Enter}');
    expect(field()).toHaveValue('');
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    await user.click(option('Goa'));

    const chips = screen.getByRole('list', { name: 'Destination' });
    expect(chips.querySelectorAll('.cai-chip')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Kerala' })).toHaveAttribute('aria-pressed', 'true');
    expect(
      Array.from(container.querySelectorAll<HTMLInputElement>('input[type="hidden"]')).map(
        (i) => i.value,
      ),
    ).toEqual(['kerala', 'goa']);

    await user.click(screen.getByRole('button', { name: 'Kerala' }));
    expect(screen.queryByRole('button', { name: 'Kerala' })).toBeNull();
    expect(field()).toHaveFocus();

    await user.keyboard('{Backspace}');
    expect(screen.queryByRole('list')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('says it is searching while options load, and shows server options unfiltered', async () => {
    setWide();
    const user = userEvent.setup();
    const { rerender } = render(
      <Combobox label="Destination" options={[]} filter={false} loading />,
    );
    await user.type(field(), 'zz');
    expect(screen.getByText('Searching…')).toBeInTheDocument();
    rerender(<Combobox label="Destination" options={places.slice(0, 2)} filter={false} />);
    expect(optionNames()).toEqual(['Kashmīr', 'Kerala']);
  });

  it('closes when someone presses outside it', async () => {
    setWide();
    const user = userEvent.setup();
    render(
      <>
        <Combobox label="Destination" options={places} />
        <p>Elsewhere</p>
      </>,
    );
    await user.click(field());
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByText('Elsewhere'));
    expect(field()).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Combobox, on phones', () => {
  it('is a button that opens a sheet, with a search field that filters the list', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <Combobox
        label="Destination"
        options={places}
        placeholder="Search destinations"
        onChange={onChange}
      />,
    );
    const trigger = field();
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveTextContent('Search destinations');
    await expectNoAxeViolations(container);

    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Destination' });
    const search = screen.getByRole('combobox', { name: 'Search' });
    expect(dialog).toContainElement(search);
    expect(search).toHaveFocus();
    await user.type(search, 'sik');
    expect(optionNames()).toEqual(['Sikkim']);
    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith('sikkim');
    expect(field()).toHaveTextContent('Sikkim');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps the sheet open to choose several, until Done', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Combobox label="Destination" options={places} multiple onChange={onChange} />);
    await user.click(field());
    await user.click(option('Goa'));
    await user.click(option('Kerala'));
    expect(onChange).toHaveBeenLastCalledWith(['goa', 'kerala']);
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getAllByRole('button', { name: /Goa|Kerala/ })).toHaveLength(2);
  });
});

describe('Combobox props', () => {
  it('takes an id, points the ref at the field, and can be disabled or in error', () => {
    setWide();
    const ref = createRef<HTMLElement>();
    render(
      <Combobox
        ref={ref}
        id="dest"
        label="Destination"
        options={places}
        required
        disabled
        error="Choose a destination"
        className="extra"
      />,
    );
    const input = field();
    expect(input).toBe(ref.current);
    expect(input).toHaveAttribute('id', 'dest');
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Choose a destination');
    expect(input.closest('.cai-combobox')).toHaveClass('cai-input-field', 'extra');
  });
});
