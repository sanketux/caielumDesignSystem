import {
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type FormHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Alert } from '../Alert';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { InputField } from '../InputField';
import type { ListboxOption } from '../Listbox';
import { Select } from '../Select';
import { Textarea } from '../Textarea';
import { cx } from '../utils/cx';

/** What someone sends. The mobile number is as typed, without the +91. */
export interface EnquiryValues {
  name: string;
  mobile: string;
  email: string;
  /** The travel month's option value, or null when none is chosen. */
  month: string | null;
  whatsapp: boolean;
  notes: string;
}

/** The fields that can be wrong, each with what to do about it. */
export type EnquiryErrors = Partial<Record<'name' | 'mobile' | 'email', string>>;

/** The words the card shows once the enquiry is sent. */
export interface EnquirySuccess {
  /** Replaces the title. */
  title?: ReactNode;
  /** Replaces the description. */
  description?: ReactNode;
  /** The Positive Alert's title. */
  alertTitle?: ReactNode;
  /** The Positive Alert's message, such as the reference number. */
  message?: ReactNode;
  /** One next step, usually a Secondary Button. It spans the card. */
  action?: ReactNode;
}

export interface EnquiryFormProps extends Omit<
  FormHTMLAttributes<HTMLFormElement>,
  'onSubmit' | 'title' | 'children'
> {
  /**
   * Sends the enquiry. Called only once every field passes. While its promise is pending the
   * fields are disabled and the button loads; when it resolves the card shows the success state,
   * and when it rejects the card shows `failureMessage` so someone can try again.
   */
  onSubmit: (values: EnquiryValues) => void | Promise<void>;
  /** The card's heading. */
  title?: ReactNode;
  /** A line under the heading. */
  description?: ReactNode;
  /** What comes with the enquiry, such as the package and choices. Shown in a tinted strip. */
  context?: ReactNode;
  /** The Travel month choices. Defaults to the next twelve months. */
  months?: ListboxOption[];
  /** Values to start with, such as a signed-in person's name and number. */
  defaultValues?: Partial<EnquiryValues>;
  /** The button's label. */
  submitLabel?: string;
  /** The button's label while sending. */
  submittingLabel?: string;
  /** The promise under the button. Keep it: it says one person calls back. */
  footnote?: ReactNode;
  /** The words and action once sent. */
  success?: EnquirySuccess;
  /** Shown in the Negative Alert when onSubmit rejects. */
  failureMessage?: ReactNode;
  /** The heading's level, to fit the page around it. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** The next `count` months from `from`, as Travel month options: "October 2026", "2026-10". */
export function enquiryMonths(count = 12, from = new Date()): ListboxOption[] {
  const format = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth() + i, 1);
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return { value, label: format.format(d) };
  });
}

/** Checks the values as the form does: a name, a 10-digit mobile number, and an email if given. */
export function validateEnquiry(values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (!values.name.trim()) errors.name = 'Enter your name';
  const digits = values.mobile.replace(/[\s-]/g, '');
  if (!digits) errors.mobile = 'Enter your mobile number';
  else if (!/^\d{10}$/.test(digits)) errors.mobile = 'Enter a valid 10-digit mobile number';
  const email = values.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter an email address like name@example.com';
  }
  return errors;
}

const FIELDS = ['name', 'mobile', 'email'] as const;
const COUNT = ['One thing needs', 'Two things need', 'Three things need'];

/**
 * A pattern: the card someone fills in to ask about a package, built from Input field, Select,
 * Checkbox, Textarea, Alert and Button. It checks the fields, shows what needs fixing, sends,
 * and thanks. The ref points to the <form>.
 */
export const EnquiryForm = forwardRef<HTMLFormElement, EnquiryFormProps>(function EnquiryForm(
  {
    onSubmit,
    title = 'Ask about this package',
    description = 'Your selections come through with the enquiry, so nobody asks you to repeat yourself.',
    context,
    months,
    defaultValues,
    submitLabel = 'Send enquiry',
    submittingLabel = 'Sending…',
    footnote = 'A destination expert calls you, usually the same day. One person handles your trip from that call onward.',
    success,
    failureMessage = 'We could not send your enquiry. Check your connection and send again.',
    headingLevel = 2,
    id,
    className,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const base = id ?? `cai-enquiry-${autoId.replace(/:/g, '')}`;
  const Heading = `h${headingLevel}` as const;
  const monthOptions = useMemo(() => months ?? enquiryMonths(), [months]);

  const [values, setValues] = useState<EnquiryValues>({
    name: '',
    mobile: '',
    email: '',
    month: null,
    whatsapp: true,
    notes: '',
    ...defaultValues,
  });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<'editing' | 'submitting' | 'sent'>('editing');
  const [failed, setFailed] = useState(false);

  const titleRef = useRef<HTMLHeadingElement>(null);
  const fieldRefs = {
    name: useRef<HTMLInputElement>(null),
    mobile: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
  };

  // Once sent, the fields go, so focus moves to the heading that says what happened.
  useEffect(() => {
    if (status === 'sent') titleRef.current?.focus();
  }, [status]);

  const set = <K extends keyof EnquiryValues>(key: K, value: EnquiryValues[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    // A field already marked wrong is checked again as it is fixed.
    if (key in errors) {
      const again = validateEnquiry(next);
      setErrors((current) => {
        const updated = { ...current };
        const field = key as keyof EnquiryErrors;
        if (again[field]) updated[field] = again[field];
        else delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== 'editing') return;
    const found = validateEnquiry(values);
    setErrors(found);
    setFailed(false);
    const first = FIELDS.find((f) => found[f]);
    if (first) {
      fieldRefs[first].current?.focus();
      return;
    }
    setStatus('submitting');
    try {
      await onSubmit(values);
      setStatus('sent');
    } catch {
      setStatus('editing');
      setFailed(true);
    }
  };

  const sent = status === 'sent';
  const busy = status === 'submitting';
  const errorCount = FIELDS.filter((f) => errors[f]).length;

  return (
    <form
      noValidate
      aria-labelledby={`${base}-title`}
      {...props}
      id={id}
      ref={ref}
      className={cx('cai-enquiry-form', className)}
      onSubmit={handleSubmit}
    >
      <div className="cai-enquiry-form__head">
        <Heading
          ref={titleRef}
          className="cai-enquiry-form__title"
          id={`${base}-title`}
          tabIndex={-1}
        >
          {sent ? (success?.title ?? 'Enquiry sent') : title}
        </Heading>
        <p className="cai-enquiry-form__description">
          {sent
            ? (success?.description ??
              'A destination expert will call you today. One person handles your trip from that call onward.')
            : description}
        </p>
      </div>

      {!sent && context != null && context !== false && (
        <p className="cai-enquiry-form__context">{context}</p>
      )}

      {sent ? (
        <Alert
          intent="positive"
          title={success?.alertTitle ?? 'We have your enquiry'}
          className="cai-enquiry-form__alert"
        >
          {success?.message}
        </Alert>
      ) : failed ? (
        <Alert
          intent="negative"
          title="Your enquiry did not send"
          role="alert"
          className="cai-enquiry-form__alert"
        >
          {failureMessage}
        </Alert>
      ) : errorCount > 0 ? (
        <Alert
          intent="negative"
          title={`${COUNT[errorCount - 1]} fixing`}
          className="cai-enquiry-form__alert"
        >
          Check the highlighted fields below and send again.
        </Alert>
      ) : null}

      {!sent && (
        <div className="cai-enquiry-form__fields">
          <div className="cai-enquiry-form__row">
            <InputField
              ref={fieldRefs.name}
              id={`${base}-name`}
              name="name"
              label="Name"
              placeholder="Your full name"
              autoComplete="name"
              required
              disabled={busy}
              value={values.name}
              error={errors.name}
              onChange={(e) => set('name', e.target.value)}
            />
            <InputField
              ref={fieldRefs.mobile}
              id={`${base}-mobile`}
              name="mobile"
              label="Mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              prefix="+91"
              placeholder="98220 00000"
              required
              disabled={busy}
              value={values.mobile}
              error={errors.mobile}
              onChange={(e) => set('mobile', e.target.value)}
            />
          </div>
          <div className="cai-enquiry-form__row">
            <InputField
              ref={fieldRefs.email}
              id={`${base}-email`}
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="Optional"
              disabled={busy}
              value={values.email}
              error={errors.email}
              onChange={(e) => set('email', e.target.value)}
            />
            <Select
              id={`${base}-month`}
              name="month"
              label="Travel month"
              placeholder="Select month"
              options={monthOptions}
              showMessage={false}
              disabled={busy}
              value={values.month}
              onChange={(value) => set('month', value)}
            />
          </div>
          <Checkbox
            id={`${base}-whatsapp`}
            name="whatsapp"
            label="This is my WhatsApp number"
            disabled={busy}
            checked={values.whatsapp}
            onChange={(e) => set('whatsapp', e.target.checked)}
          />
          <Textarea
            id={`${base}-notes`}
            name="notes"
            label="Anything we should know"
            placeholder="Dates you cannot move, dietary needs, anyone travelling with reduced mobility"
            helperText="Optional. Anything that would help us plan."
            disabled={busy}
            value={values.notes}
            onChange={(e) => set('notes', e.target.value)}
          />
        </div>
      )}

      {sent ? (
        isValidElement<{ className?: string }>(success?.action) ? (
          cloneElement(success.action as ReactElement<{ className?: string }>, {
            className: cx(
              (success.action as ReactElement<{ className?: string }>).props.className,
              'cai-enquiry-form__action',
            ),
          })
        ) : (
          (success?.action ?? null)
        )
      ) : (
        <Button type="submit" loading={busy} className="cai-enquiry-form__submit">
          {busy ? submittingLabel : submitLabel}
        </Button>
      )}

      {!sent && footnote != null && footnote !== false && (
        <p className="cai-enquiry-form__footnote">{footnote}</p>
      )}
    </form>
  );
});
