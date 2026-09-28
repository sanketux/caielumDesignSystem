// The enquiry form in each of Figma's states, turned into HTML markup and React code.
// It is built from the other components' own generators, so its fields are always their markup;
// enquiryFormCode.test.tsx checks the form around them against what the React component renders.
import { toHtml as alertHtml } from '../alert/alertCode';
import { toHtml as buttonHtml } from '../button/buttonCode';
import { toHtml as checkboxHtml } from '../checkbox/checkboxCode';
import { toHtml as fieldHtml, type FieldConfig } from '../input-field/inputFieldCode';
import { toHtml as selectHtml } from '../select/selectCode';
import { toHtml as textareaHtml } from '../textarea/textareaCode';

export type EnquiryState = 'default' | 'error' | 'submitting' | 'success';

export interface EnquiryConfig {
  state: EnquiryState;
  /** The start of every id in the form. */
  id?: string;
  /** The tinted strip that says what comes with the enquiry. */
  context?: string;
  /** What is already typed in, such as a signed-in person's details. */
  values?: Partial<Record<'name' | 'mobile' | 'email', string>>;
}

export const STATES: EnquiryState[] = ['default', 'error', 'submitting', 'success'];
export const STATE_NAMES: Record<EnquiryState, string> = {
  default: 'Default',
  error: 'Error',
  submitting: 'Submitting',
  success: 'Success',
};

/** Figma's words. */
export const COPY = {
  title: 'Ask about this package',
  description:
    'Your selections come through with the enquiry, so nobody asks you to repeat yourself.',
  context:
    'Sending: Kerala Backwaters & Hills Escape · Standard · Couple · 2 travellers · flexible dates',
  footnote:
    'A destination expert calls you, usually the same day. One person handles your trip from that call onward.',
  successTitle: 'Enquiry sent',
  successDescription:
    'A destination expert will call you today. One person handles your trip from that call onward.',
  successAlertTitle: 'We have your enquiry',
  successMessage: 'Reference ENQ-4821. We’ve sent a copy to your WhatsApp.',
  successAction: 'Download the itinerary',
} as const;

/** The docs' Travel month choices, fixed so the examples do not change with the date. */
export const MONTHS = [
  { value: '2026-10', label: 'October 2026' },
  { value: '2026-11', label: 'November 2026' },
  { value: '2026-12', label: 'December 2026' },
  { value: '2027-01', label: 'January 2027' },
  { value: '2027-02', label: 'February 2027' },
  { value: '2027-03', label: 'March 2027' },
];

/** What each state has typed in, as Figma draws it. */
const VALUES: Record<
  EnquiryState,
  { name: string; mobile: string; email: string; month: string | null }
> = {
  default: { name: '', mobile: '', email: '', month: null },
  error: { name: '', mobile: '9822', email: '', month: null },
  submitting: { name: 'Asha Menon', mobile: '98220 00000', email: '', month: '2026-12' },
  success: { name: '', mobile: '', email: '', month: null },
};
const ERRORS: Partial<Record<'name' | 'mobile', string>> = {
  name: 'Enter your name',
  mobile: 'Enter a valid 10-digit mobile number',
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const indent = (html: string, by: string) => html.replace(/^/gm, by);
/** Adds attributes the field generators do not write, such as name, to the element with this id. */
const withAttrs = (html: string, id: string, extra: string) =>
  html.replace(`id="${id}"`, `id="${id}" ${extra}`);
/** Adds a class to the first element's class list. */
const withClass = (html: string, root: string, extra: string) =>
  html.replace(`class="${root}`, `class="${extra} ${root}`);

function input(
  cfg: EnquiryConfig,
  key: 'name' | 'mobile' | 'email',
  field: Omit<FieldConfig, 'id' | 'content'>,
  extra: string,
) {
  const id = `${cfg.id ?? 'enquiry'}-${key}`;
  const value = cfg.values?.[key] ?? VALUES[cfg.state][key];
  const error = cfg.state === 'error' ? ERRORS[key as 'name' | 'mobile'] : undefined;
  const html = fieldHtml({
    ...field,
    id,
    content: value ? 'filled' : 'empty',
    value,
    state: error ? 'error' : cfg.state === 'submitting' ? 'disabled' : 'default',
    error,
  });
  return withAttrs(html, id, `name="${key}" ${extra}`);
}

/** The markup for one state. The Negative Alert is always there on the form, hidden until needed. */
export function toHtml(cfg: EnquiryConfig): string {
  const base = cfg.id ?? 'enquiry';
  const sent = cfg.state === 'success';
  const disabled = cfg.state === 'submitting';
  const context = cfg.context ?? COPY.context;
  const parts: string[] = [];

  parts.push(
    [
      '<div class="cai-enquiry-form__head">',
      `  <h2 class="cai-enquiry-form__title" id="${base}-title" tabindex="-1">${escapeHtml(sent ? COPY.successTitle : COPY.title)}</h2>`,
      `  <p class="cai-enquiry-form__description">${escapeHtml(sent ? COPY.successDescription : COPY.description)}</p>`,
      '</div>',
    ].join('\n'),
  );

  if (sent) {
    parts.push(
      withClass(
        alertHtml({
          intent: 'positive',
          title: COPY.successAlertTitle,
          message: COPY.successMessage,
        }),
        'cai-alert',
        'cai-enquiry-form__alert',
      ),
      withClass(
        buttonHtml({
          intent: 'secondary',
          size: 'md',
          content: 'label',
          label: COPY.successAction,
        }),
        'cai-button',
        'cai-enquiry-form__action',
      ),
    );
    return `<form class="cai-enquiry-form" aria-labelledby="${base}-title" novalidate>\n${indent(parts.join('\n'), '  ')}\n</form>`;
  }

  parts.push(`<p class="cai-enquiry-form__context">${escapeHtml(context)}</p>`);

  const errorAlert = withClass(
    alertHtml({
      intent: 'negative',
      title: 'Two things need fixing',
      message: 'Check the highlighted fields below and send again.',
    }),
    'cai-alert',
    'cai-enquiry-form__alert',
  );
  parts.push(
    cfg.state === 'error' ? errorAlert : errorAlert.replace('<div class="', '<div hidden class="'),
  );

  const name = input(
    cfg,
    'name',
    { label: 'Name', placeholder: 'Your full name', required: true },
    'autocomplete="name"',
  );
  const mobile = input(
    cfg,
    'mobile',
    { label: 'Mobile', type: 'tel', placeholder: '98220 00000', required: true, prefix: '+91' },
    'inputmode="numeric" autocomplete="tel-national"',
  );
  const email = input(
    cfg,
    'email',
    { label: 'Email', type: 'email', placeholder: 'Optional' },
    'autocomplete="email"',
  );
  const month = selectHtml({
    id: `${base}-month`,
    name: 'month',
    label: 'Travel month',
    placeholder: 'Select month',
    options: MONTHS,
    value: VALUES[cfg.state].month,
    disabled,
  });
  const whatsapp = checkboxHtml({
    id: `${base}-whatsapp`,
    name: 'whatsapp',
    label: 'This is my WhatsApp number',
    checked: true,
    state: disabled ? 'disabled' : 'default',
  });
  const notes = withAttrs(
    textareaHtml({
      id: `${base}-notes`,
      label: 'Anything we should know',
      content: 'empty',
      placeholder: 'Dates you cannot move, dietary needs, anyone travelling with reduced mobility',
      helperText: 'Optional. Anything that would help us plan.',
      state: disabled ? 'disabled' : 'default',
    }),
    `${base}-notes`,
    'name="notes"',
  );
  const row = (a: string, b: string) =>
    `<div class="cai-enquiry-form__row">\n${indent(a, '  ')}\n${indent(b, '  ')}\n</div>`;
  parts.push(
    `<div class="cai-enquiry-form__fields">\n${indent(
      [row(name, mobile), row(email, month), whatsapp, notes].join('\n'),
      '  ',
    )}\n</div>`,
  );

  parts.push(
    withClass(
      buttonHtml({
        intent: 'primary',
        size: 'md',
        content: 'label',
        label: disabled ? 'Sending…' : 'Send enquiry',
        type: 'submit',
        state: disabled ? 'loading' : undefined,
      }),
      'cai-button',
      'cai-enquiry-form__submit',
    ),
  );
  parts.push(`<p class="cai-enquiry-form__footnote">${escapeHtml(COPY.footnote)}</p>`);

  return `<form class="cai-enquiry-form" aria-labelledby="${base}-title" novalidate>\n${indent(parts.join('\n'), '  ')}\n</form>`;
}

/** A complete React snippet: the imports, the send and the form. */
export function toReact(cfg: Pick<EnquiryConfig, 'context'> = {}): string {
  const context = cfg.context ?? COPY.context;
  return `import { Button, EnquiryForm } from '@sanketux/react';

async function sendEnquiry(values) {
  const response = await fetch('/api/enquiries', {
    method: 'POST',
    body: JSON.stringify({ ...values, packageId: 'kerala-backwaters' }),
  });
  if (!response.ok) throw new Error('Not sent');
}

<EnquiryForm
  context="${context}"
  onSubmit={sendEnquiry}
  success={{
    message: 'Reference ENQ-4821. We’ve sent a copy to your WhatsApp.',
    action: <Button intent="secondary">${COPY.successAction}</Button>,
  }}
/>`;
}

/** For HTML and PHP pages: checks the form before it is sent, as the React component does. */
export const toScript = () => `<script>
  // Checks each enquiry form before it is sent. The server answers with the Success markup.
  document.querySelectorAll('.cai-enquiry-form').forEach((form) => {
    const rules = {
      name: (v) => (v.trim() ? '' : 'Enter your name'),
      mobile: (v) => {
        const digits = v.replace(/[\\s-]/g, '');
        if (!digits) return 'Enter your mobile number';
        return /^\\d{10}$/.test(digits) ? '' : 'Enter a valid 10-digit mobile number';
      },
      email: (v) =>
        !v.trim() || /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v.trim())
          ? ''
          : 'Enter an email address like name@example.com',
    };
    const counts = ['One thing needs fixing', 'Two things need fixing', 'Three things need fixing'];
    const alert = form.querySelector('.cai-enquiry-form__alert');

    // Marks one field and returns whether it is wrong.
    const check = (input) => {
      const error = rules[input.name](input.value);
      const message = document.getElementById(input.id + '-message');
      const described = (input.getAttribute('aria-describedby') || '')
        .split(' ')
        .filter((id) => id && id !== message.id);
      message.textContent = error;
      if (error) {
        input.setAttribute('aria-invalid', 'true');
        described.push(message.id);
      } else {
        input.removeAttribute('aria-invalid');
      }
      if (described.length) input.setAttribute('aria-describedby', described.join(' '));
      else input.removeAttribute('aria-describedby');
      return Boolean(error);
    };
    const showCount = (wrong) => {
      alert.hidden = wrong === 0;
      if (wrong) alert.querySelector('.cai-alert__title').textContent = counts[wrong - 1];
    };

    form.addEventListener('submit', (event) => {
      const wrong = Object.keys(rules).map((name) => form.elements[name]).filter(check);
      showCount(wrong.length);
      if (wrong.length) {
        event.preventDefault();
        wrong[0].focus();
        return;
      }
      const button = form.querySelector('.cai-enquiry-form__submit');
      button.setAttribute('aria-busy', 'true');
      button.setAttribute('aria-disabled', 'true');
      button.insertAdjacentHTML('afterbegin', '<span class="cai-button__spinner" aria-hidden="true"></span>');
      button.querySelector('.cai-button__label').textContent = 'Sending…';
      // Disabled fields are not sent, so they are disabled once the browser has read them.
      setTimeout(() => {
        form.querySelectorAll('input, select, textarea').forEach((field) => (field.disabled = true));
      });
    });

    // A field already marked wrong is checked again as it is fixed.
    form.addEventListener('input', (event) => {
      if (!(event.target.name in rules) || !event.target.hasAttribute('aria-invalid')) return;
      check(event.target);
      showCount(form.querySelectorAll('[aria-invalid="true"]').length);
    });
  });
</script>`;
