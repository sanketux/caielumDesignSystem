import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button';
import { EnquiryForm, enquiryMonths, validateEnquiry, type EnquiryValues } from './EnquiryForm';

// jsdom has no layout or stylesheet, so colour contrast is checked in Storybook instead.
async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { region: { enabled: false }, 'color-contrast': { enabled: false } },
  });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

const MONTHS = [
  { value: '2026-10', label: 'October 2026' },
  { value: '2026-11', label: 'November 2026' },
];
const CONTEXT = 'Sending: Kerala Backwaters & Hills Escape · Standard · Couple';

const field = (name: string) => screen.getByRole('textbox', { name: new RegExp(`^${name}`) });
const send = () => screen.getByRole('button', { name: /Send enquiry|Sending/ });

/** A promise the test settles by hand, to see the Submitting state. */
function pending() {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('EnquiryForm', () => {
  it('is a form named by its heading, with Figma’s fields, context and promise', async () => {
    const { container } = render(
      <EnquiryForm onSubmit={() => {}} context={CONTEXT} months={MONTHS} />,
    );
    const form = screen.getByRole('form', { name: 'Ask about this package' });
    expect(form.className).toBe('cai-enquiry-form');
    expect(form).toHaveAttribute('novalidate');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Ask about this package');
    expect(screen.getByText(CONTEXT)).toHaveClass('cai-enquiry-form__context');
    expect(field('Name')).toBeRequired();
    expect(field('Mobile')).toHaveAttribute('type', 'tel');
    expect(field('Email')).not.toBeRequired();
    expect(screen.getByRole('combobox', { name: 'Travel month' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'This is my WhatsApp number' })).toBeChecked();
    expect(field('Anything we should know')).toBeInTheDocument();
    expect(send()).toHaveAttribute('type', 'submit');
    expect(screen.getByText(/One person handles your trip/)).toHaveClass(
      'cai-enquiry-form__footnote',
    );
    expect(container.querySelector('.cai-alert')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('says what needs fixing, marks those fields and focuses the first, without sending', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    const { container } = render(<EnquiryForm onSubmit={onSubmit} months={MONTHS} />);
    await user.type(field('Mobile'), '9822');
    await user.click(send());

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Two things need fixing')).toBeInTheDocument();
    expect(field('Name')).toHaveAttribute('aria-invalid', 'true');
    expect(field('Name')).toHaveAccessibleDescription('Enter your name');
    expect(field('Mobile')).toHaveAccessibleDescription(
      expect.stringContaining('Enter a valid 10-digit mobile number'),
    );
    expect(field('Name')).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it('checks a marked field again as it is fixed, and drops the Alert once all are', async () => {
    const user = userEvent.setup();
    const { container } = render(<EnquiryForm onSubmit={() => {}} months={MONTHS} />);
    await user.click(send());
    expect(screen.getByText('Two things need fixing')).toBeInTheDocument();

    await user.type(field('Name'), 'Asha Menon');
    expect(field('Name')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByText('One thing needs fixing')).toBeInTheDocument();

    await user.type(field('Mobile'), '98220 00000');
    expect(container.querySelector('.cai-alert')).toBeNull();
  });

  it('sends the values, disables the fields while sending, then thanks and focuses the heading', async () => {
    const sending = pending();
    const onSubmit = vi.fn(() => sending.promise);
    const user = userEvent.setup();
    const { container } = render(
      <EnquiryForm
        onSubmit={onSubmit}
        context={CONTEXT}
        months={MONTHS}
        success={{
          message: 'Reference ENQ-4821.',
          action: <Button intent="secondary">Download the itinerary</Button>,
        }}
      />,
    );
    await user.type(field('Name'), 'Asha Menon');
    await user.type(field('Mobile'), '98220 00000');
    await user.click(screen.getByRole('checkbox'));
    await user.click(send());

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Asha Menon',
      mobile: '98220 00000',
      email: '',
      month: null,
      whatsapp: false,
      notes: '',
    } satisfies EnquiryValues);
    expect(send()).toHaveTextContent('Sending…');
    expect(send()).toHaveAttribute('aria-busy', 'true');
    expect(field('Name')).toBeDisabled();
    expect(screen.getByRole('combobox')).toBeDisabled();

    await act(async () => sending.resolve());
    const heading = screen.getByRole('heading', { name: 'Enquiry sent' });
    expect(heading).toHaveFocus();
    expect(screen.getByRole('form', { name: 'Enquiry sent' })).toBeInTheDocument();
    expect(container.querySelector('.cai-alert--positive')).toHaveTextContent(
      'We have your enquiry',
    );
    expect(screen.getByText('Reference ENQ-4821.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download the itinerary' })).toHaveClass(
      'cai-button--secondary',
      'cai-enquiry-form__action',
    );
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByText(CONTEXT)).toBeNull();
    expect(screen.queryByText(/usually the same day/)).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('says so when sending fails, and lets someone send again', async () => {
    const sending = pending();
    const user = userEvent.setup();
    render(
      <EnquiryForm
        onSubmit={() => sending.promise}
        months={MONTHS}
        defaultValues={{ name: 'Asha Menon', mobile: '9822000000' }}
      />,
    );
    await user.click(send());
    await act(async () => sending.reject(new Error('offline')));

    expect(screen.getByRole('alert')).toHaveTextContent('Your enquiry did not send');
    expect(field('Name')).toBeEnabled();
    expect(send()).toHaveTextContent('Send enquiry');
  });

  it('takes its own words, a heading level, other props and the ref', () => {
    const ref = createRef<HTMLFormElement>();
    render(
      <EnquiryForm
        ref={ref}
        id="enquiry"
        onSubmit={() => {}}
        months={MONTHS}
        title="Ask about Munnar"
        description="We reply the same day."
        submitLabel="Ask us"
        footnote={false}
        headingLevel={3}
        className="extra"
        data-test="form"
      />,
    );
    const form = screen.getByRole('form', { name: 'Ask about Munnar' });
    expect(form).toBe(ref.current);
    expect(form).toHaveAttribute('id', 'enquiry');
    expect(form.className).toBe('cai-enquiry-form extra');
    expect(form).toHaveAttribute('data-test', 'form');
    expect(screen.getByRole('heading', { level: 3 })).toHaveAttribute('id', 'enquiry-title');
    expect(field('Name')).toHaveAttribute('id', 'enquiry-name');
    expect(screen.getByRole('button', { name: 'Ask us' })).toBeInTheDocument();
    expect(screen.queryByText(/usually the same day/)).toBeNull();
  });
});

describe('validateEnquiry', () => {
  const ok: EnquiryValues = {
    name: 'Asha',
    mobile: '98220 00000',
    email: '',
    month: null,
    whatsapp: true,
    notes: '',
  };

  it('passes a name and a 10-digit number, with spaces or dashes', () => {
    expect(validateEnquiry(ok)).toEqual({});
    expect(validateEnquiry({ ...ok, mobile: '98220-00000' })).toEqual({});
  });

  it('asks for a name, a number of ten digits, and an email that looks like one', () => {
    expect(validateEnquiry({ ...ok, name: '  ', mobile: '', email: 'asha@' })).toEqual({
      name: 'Enter your name',
      mobile: 'Enter your mobile number',
      email: 'Enter an email address like name@example.com',
    });
    expect(validateEnquiry({ ...ok, mobile: '982200000' }).mobile).toBe(
      'Enter a valid 10-digit mobile number',
    );
  });
});

describe('enquiryMonths', () => {
  it('lists the next months from the one given, across the year end', () => {
    expect(enquiryMonths(3, new Date(2026, 10, 20))).toEqual([
      { value: '2026-11', label: 'November 2026' },
      { value: '2026-12', label: 'December 2026' },
      { value: '2027-01', label: 'January 2027' },
    ]);
  });
});
