// Content and still pictures for the dialog examples, built from the Radio code so the markup
// matches that component.
import { toHtml as radioHtml, toJsx as radioJsx } from '../radio/radioCode';
import type { DialogConfig, DialogContent } from './dialogCode';

const indent = (text: string) =>
  text
    .split('\n')
    .map((line) => (line ? `  ${line}` : line))
    .join('\n');

/** The confirmation from Figma: no body, no close button, the safe choice last. */
export const LEAVE: DialogConfig = {
  id: 'leave-dialog',
  size: 'sm',
  title: 'Leave building your personalised trip?',
  subtitle: "Your answers won't be saved. You'd start again from the first question.",
  alert: true,
  footer: { secondary: 'Leave', primary: 'Keep going' },
  focusPrimary: true,
};

export const TIER: DialogConfig = {
  id: 'tier-dialog',
  size: 'md',
  title: 'Change your hotel tier',
  subtitle: 'Every tier is a full trip. The difference is where you stay.',
  showClose: true,
  footer: { secondary: 'Cancel', primary: 'Save tier' },
};

export const POLICY: DialogConfig = {
  id: 'policy-dialog',
  size: 'lg',
  title: 'Cancellation policy',
  showClose: true,
  footer: { primary: 'Done' },
};

/** Radios named by the dialog's title. */
export function tierContent(dialogId: string, name = 'tier'): DialogContent {
  const tiers = [
    { value: 'standard', label: 'Standard' },
    { value: 'deluxe', label: 'Deluxe', checked: true },
    { value: 'luxury', label: 'Luxury' },
  ];
  // The radios stack; the dialog's title names the group.
  const open = `role="radiogroup" aria-labelledby="${dialogId}-title"`;
  return {
    html: [
      `<div ${open} style="display: grid; gap: 4px">`,
      ...tiers.map((t) =>
        indent(radioHtml({ label: t.label, name, value: t.value, checked: t.checked })),
      ),
      '</div>',
    ].join('\n'),
    jsx: [
      `<div ${open} style={{ display: 'grid', gap: 4 }}>`,
      ...tiers.map((t) =>
        indent(radioJsx({ label: t.label, name, value: t.value, checked: t.checked })),
      ),
      '</div>',
    ].join('\n'),
    uses: ['Radio'],
  };
}

const POLICY_TEXT = [
  'Cancel up to 45 days before you travel and we refund everything but the 10% booking deposit.',
  'Between 44 and 15 days before, we refund half of what you have paid. Hotels, trains and permits booked for you cannot always be undone, and this covers them.',
  'Within 14 days of travel we cannot refund the trip, but you can move it to new dates within a year for a change fee of 5%.',
  'If we have to cancel, for weather, unrest or a closed route, you get every rupee back, or a new trip of the same value.',
  'Travel insurance is not included. We recommend a policy that covers cancellation for illness.',
];

export const policyContent: DialogContent = {
  html: POLICY_TEXT.map((p) => `<p>${p}</p>`).join('\n'),
  jsx: POLICY_TEXT.map((p) => `<p>${p}</p>`).join('\n'),
};

/** A short paragraph, for the playground's body. */
export const noteContent: DialogContent = {
  html: "<p>You've answered 6 of 9 questions: where, when and who is travelling.</p>",
  jsx: '<p>You&apos;ve answered 6 of 9 questions: where, when and who is travelling.</p>',
};

let pictures = 0;

/** Radio names, ids and the references to them, suffixed so no two pictures share one. */
const unique = (html: string, key: string) =>
  html.replace(
    / (name|id|aria-labelledby|aria-describedby)="([^"]+)"/g,
    (_, attr: string, value: string) => ` ${attr}="${value}-${key}"`,
  );

/**
 * A still dialog over a page, as a tablet or desktop screen shows it. Inert: it is a picture, so
 * nothing in it takes focus or reaches screen readers twice. Radios group by name across the
 * whole page, and ids must be unique, so each picture gets its own, from `key` or a count. `scrollTo` draws the
 * body's content moved up by that much, as a scrolled dialog shows it.
 */
export function inScreen(
  dialog: string,
  options: { className?: string; key?: string; scrollTo?: number } = {},
) {
  const key = options.key ?? `d${++pictures}`;
  const cls = ['dg-screen', options.className].filter(Boolean).join(' ');
  const scrolled = options.scrollTo
    ? dialog.replace(
        /(class="cai-dialog__body">\s*<[a-z]+)/,
        `$1 style="margin-block-start: -${options.scrollTo}px"`,
      )
    : dialog;
  return [
    `<div class="${cls}" inert>`,
    '  <div class="bs-page"><span></span><span></span><span></span><span></span><span></span></div>',
    '  <div class="bs-scrim"></div>',
    `  <div class="dg-center">${unique(scrolled, key)}</div>`,
    '</div>',
  ].join('\n');
}
