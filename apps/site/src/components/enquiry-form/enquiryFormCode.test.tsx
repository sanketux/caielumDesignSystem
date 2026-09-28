// The HTML the docs tell people to copy must match what the React component renders, in each state.
// The fields inside are other components, whose own tests check their markup, so here each is
// compared by its classes and state; everything the form adds around them is compared in full.
import { Button, EnquiryForm, type EnquiryFormProps } from '@sanketux/react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { COPY, MONTHS, STATES, toHtml, toScript, type EnquiryState } from './enquiryFormCode';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PARTS = ['cai-input-field', 'cai-checkbox', 'cai-textarea', 'cai-alert', 'cai-button'];

// A comparable description of an element, with the components inside it summarised.
function describeNode(node: Node): unknown {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim();
    return text ? text : null;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const el = node as Element;
  if (el.hasAttribute('hidden')) return null;
  const classes = Array.from(el.classList).sort();
  if (PARTS.some((p) => el.classList.contains(p))) {
    return {
      part: classes.filter((c) => c.startsWith('cai-')).join(' '),
      text: el.querySelector('.cai-alert__title, .cai-button__label, label')?.textContent?.trim(),
      disabled:
        !!el.querySelector(':is(input, select, textarea, button)[disabled]') ||
        el.hasAttribute('disabled'),
      invalid: !!el.querySelector('[aria-invalid="true"]'),
    };
  }
  const attrs = Object.fromEntries(
    Array.from(el.attributes).map((a) => [
      a.name,
      a.name === 'class' ? classes.join(' ') : a.value,
    ]),
  );
  return {
    tag: el.tagName.toLowerCase(),
    attrs,
    children: Array.from(el.childNodes)
      .map(describeNode)
      .filter((c) => c !== null),
  };
}

function describeHtml(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html;
  return describeNode(host.querySelector('.cai-enquiry-form')!);
}

let host: HTMLDivElement | null = null;
afterEach(() => {
  host?.remove();
  host = null;
});

/** Renders the React form and drives it into a state, as someone would. */
async function reactIn(state: EnquiryState) {
  host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const props: EnquiryFormProps = {
    id: 'enquiry',
    context: COPY.context,
    months: MONTHS,
    onSubmit: state === 'submitting' ? () => new Promise(() => {}) : () => Promise.resolve(),
    success: {
      message: COPY.successMessage,
      action: <Button intent="secondary">{COPY.successAction}</Button>,
    },
  };
  if (state === 'error') props.defaultValues = { mobile: '9822' };
  if (state === 'submitting' || state === 'success') {
    props.defaultValues = { name: 'Asha Menon', mobile: '98220 00000', month: '2026-12' };
  }
  await act(async () => root.render(<EnquiryForm {...props} />));
  const form = host.querySelector('form')!;
  if (state !== 'default') {
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
  }
  const el = host.querySelector('.cai-enquiry-form')!;
  const clone = el.cloneNode(true) as Element;
  // The id only fixes the ids inside for the comparison; the copied form has none of its own.
  clone.removeAttribute('id');
  return describeNode(clone);
}

describe('copied HTML matches the React component', () => {
  it.each(STATES)('in the %s state', async (state) => {
    expect(describeHtml(toHtml({ state }))).toEqual(await reactIn(state));
  });

  it('keeps the Negative Alert on the page, hidden, for the script to fill', () => {
    const host = document.createElement('div');
    host.innerHTML = toHtml({ state: 'default' });
    const alert = host.querySelector('.cai-enquiry-form__alert')!;
    expect(alert).toHaveProperty('hidden', true);
    expect(host.querySelector('[name="mobile"]')).toHaveProperty('type', 'tel');
    expect(host.querySelector('select[name="month"]')).not.toBeNull();
  });
});

describe('the script for HTML pages', () => {
  function page() {
    host = document.createElement('div');
    host.innerHTML = toHtml({ state: 'default' });
    document.body.append(host);
    new Function(toScript().replace(/<\/?script>/g, ''))();
    const form = host.querySelector('form')!;
    const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
    const submit = () => {
      const event = new Event('submit', { cancelable: true });
      form.dispatchEvent(event);
      return event;
    };
    const alert = host.querySelector<HTMLElement>('.cai-enquiry-form__alert')!;
    return { form, input, submit, alert };
  }

  it('stops the send, counts what needs fixing, marks the fields and focuses the first', () => {
    const { input, submit, alert } = page();
    input('mobile').value = '9822';
    expect(submit().defaultPrevented).toBe(true);
    expect(alert.hidden).toBe(false);
    expect(alert.querySelector('.cai-alert__title')!.textContent).toBe('Two things need fixing');
    expect(input('name').getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById('enquiry-name-message')!.textContent).toBe('Enter your name');
    expect(input('name').getAttribute('aria-describedby')).toBe('enquiry-name-message');
    expect(input('mobile').getAttribute('aria-describedby')).toBe(
      'enquiry-mobile-prefix enquiry-mobile-message',
    );
    expect(document.activeElement).toBe(input('name'));
  });

  it('checks a marked field again as it is typed in, and hides the Alert when all pass', () => {
    const { input, submit, alert } = page();
    submit();
    input('name').value = 'Asha';
    input('name').dispatchEvent(new Event('input', { bubbles: true }));
    expect(input('name').hasAttribute('aria-invalid')).toBe(false);
    expect(input('name').hasAttribute('aria-describedby')).toBe(false);
    expect(alert.querySelector('.cai-alert__title')!.textContent).toBe('One thing needs fixing');
    input('mobile').value = '98220 00000';
    input('mobile').dispatchEvent(new Event('input', { bubbles: true }));
    expect(alert.hidden).toBe(true);
  });

  it('lets a good form send, loading the button and then disabling the fields', async () => {
    const { form, input, submit } = page();
    input('name').value = 'Asha';
    input('mobile').value = '9822000000';
    expect(submit().defaultPrevented).toBe(false);
    const button = form.querySelector('.cai-enquiry-form__submit')!;
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.textContent).toContain('Sending…');
    expect(input('name').disabled).toBe(false);
    await new Promise((resolve) => setTimeout(resolve));
    expect(input('name').disabled).toBe(true);
  });
});
