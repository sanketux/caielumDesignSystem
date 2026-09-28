// The HTML pages copy is a native <input list>, which React does not render, so this checks the
// field around it: the wrapper, label, control, icon, caret and message must be the classes the
// React combobox draws from tablet width, and the chips the ones it draws for several choices.
import { Combobox } from '@sanketux/react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { Icon } from '../button/icons';
import { chipsHtml, PLACES, toHtml, toReact, type ComboboxConfig } from './comboboxCode';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Parts only one of the two has: the browser's suggestions, the form value, the count for
// screen readers, and the list React opens.
const SKIP = 'datalist, input[type="hidden"], .cai-combobox__status, .cai-combobox__popover';

/** Tags and classes, in order: the shape of the field. */
function shape(el: Element): unknown {
  return {
    tag: el.tagName.toLowerCase(),
    classes: Array.from(el.classList).sort().join(' '),
    children: Array.from(el.children)
      .filter((c) => !c.matches(SKIP) && c.tagName.toLowerCase() !== 'svg')
      .map(shape),
  };
}

let host: HTMLDivElement | null = null;
afterEach(() => {
  host?.remove();
  host = null;
  delete (window as { matchMedia?: unknown }).matchMedia;
});

async function reactShape(cfg: ComboboxConfig, value?: string[]) {
  window.matchMedia = ((media: string) => ({
    matches: true,
    media,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const common = {
    id: cfg.id,
    label: cfg.label,
    options: PLACES,
    placeholder: cfg.placeholder,
    leadingIcon: cfg.leadingIcon ? <Icon name={cfg.leadingIcon} /> : undefined,
    error: cfg.state === 'error' ? 'Wrong' : undefined,
    disabled: cfg.state === 'disabled',
  };
  await act(async () =>
    root.render(
      cfg.multiple ? (
        <Combobox {...common} multiple defaultValue={value ?? []} />
      ) : (
        <Combobox {...common} />
      ),
    ),
  );
  return host.querySelector('.cai-combobox')!;
}

function htmlShape(html: string) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return shape(div.querySelector('.cai-combobox')!);
}

describe('copied HTML matches the React combobox', () => {
  const cases: ComboboxConfig[] = [
    { id: 'dest', label: 'Destination', placeholder: 'Search destinations' },
    { id: 'dest', label: 'Destination', leadingIcon: 'pin' },
    { id: 'dest', label: 'Destination', state: 'error' },
    { id: 'dest', label: 'Destination', state: 'disabled' },
  ];
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))('%s', async (_, cfg) => {
    expect(htmlShape(toHtml(cfg))).toEqual(shape(await reactShape(cfg)));
  });

  it('draws the chips for several choices as React does', async () => {
    const el = await reactShape({ id: 'dest', label: 'Destination', multiple: true }, [
      'goa',
      'kerala',
    ]);
    const div = document.createElement('div');
    div.innerHTML = chipsHtml(['goa', 'kerala']);
    expect(shape(div.firstElementChild!)).toEqual(shape(el.querySelector('.cai-combobox__chips')!));
  });

  it('offers the options as the browser’s suggestions, and a group of Checkboxes for several', () => {
    const div = document.createElement('div');
    div.innerHTML = toHtml({ id: 'dest', label: 'Destination' });
    const input = div.querySelector('input')!;
    expect(input.getAttribute('list')).toBe('dest-options');
    expect(div.querySelectorAll('#dest-options option')).toHaveLength(PLACES.length);

    div.innerHTML = toHtml({ id: 'dest', label: 'Destinations', multiple: true, chosen: ['goa'] });
    expect(div.querySelector('fieldset.cai-combobox-choices legend')!.textContent).toBe(
      'Destinations',
    );
    expect(div.querySelectorAll('input[type="checkbox"]')).toHaveLength(PLACES.length);
    expect(div.querySelector<HTMLInputElement>('#dest-goa')!.checked).toBe(true);
  });

  it('writes React with the props that are set', () => {
    const code = toReact({ id: 'dest', label: 'Destinations', multiple: true, leadingIcon: 'pin' });
    expect(code).toContain("import { MapPin } from '@phosphor-icons/react';");
    expect(code).toContain('  multiple\n');
    expect(code).toContain('leadingIcon={<MapPin />}');
    expect(code).toContain('useState<string[]>([])');
  });
});
