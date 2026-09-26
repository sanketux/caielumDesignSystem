import { describe, expect, it } from 'vitest';
import { DESTINATIONS, optionHtml, toHtml, toReact } from './listboxCode';

describe('listbox docs code', () => {
  it('renders the shipped markup, with the highlight on the active option', () => {
    const html = toHtml({
      id: 'd',
      label: 'Destination',
      options: DESTINATIONS,
      value: 'kashmir',
      active: 'karnataka',
    });
    expect(html).toContain('class="cai-listbox"');
    expect(html).toContain('role="listbox"');
    expect(html).toMatch(
      /id="d-option-1"[^>]*class="cai-option cai-option--check cai-option--active"|class="cai-option cai-option--check cai-option--active"[^>]*id="d-option-1"/,
    );
    expect(html).toContain('8 packages');
  });

  it('writes options that survive quotes and commas in labels', () => {
    const code = toReact({
      label: 'Destination',
      options: [{ value: 'a', label: "Kashmir, the 'crown'", meta: '8 packages', icon: 'pin' }],
    });
    expect(code).toContain("label: 'Kashmir, the \\'crown\\''");
    expect(code).toContain('icon: <MapPin />');
    expect(code).toContain("import { MapPin } from '@phosphor-icons/react';");
  });

  it('renders a single option inside a list, so its role is valid', () => {
    expect(optionHtml({ indicator: 'radio', selected: true, children: 'Deluxe' })).toMatch(
      /role="listbox"[\s\S]*role="option"[\s\S]*aria-selected="true"/,
    );
  });
});
