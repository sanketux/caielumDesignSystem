import { Button, IconButton } from '@caielum/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowLeft, ArrowRight, Plus, Trash } from '@phosphor-icons/react';

const icons = { none: undefined, arrow: <ArrowRight />, plus: <Plus /> };

const meta = {
  title: 'Components/Button',
  component: Button,
  args: {
    children: 'Continue',
    intent: 'primary',
    size: 'md',
    loading: false,
    disabled: false,
  },
  argTypes: {
    intent: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'tertiary', 'destructive'],
      table: { defaultValue: { summary: 'primary' } },
    },
    size: {
      control: 'inline-radio',
      options: ['xs', 'sm', 'md', 'lg'],
      table: { defaultValue: { summary: 'md' } },
    },
    loading: { table: { defaultValue: { summary: 'false' } } },
    type: {
      control: false,
      description: 'Defaults to "button" so it never submits a form by accident.',
      table: { defaultValue: { summary: 'button' } },
    },
    iconLeft: { control: 'select', options: Object.keys(icons), mapping: icons },
    iconRight: { control: 'select', options: Object.keys(icons), mapping: icons },
    onClick: { action: 'clicked' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Change the controls below to try every intent, size and state. */
export const Playground: Story = {};

export const Intents: Story = {
  render: (args) => (
    <div className="docs-row">
      <Button {...args} intent="primary">
        Book now
      </Button>
      <Button {...args} intent="secondary">
        Save for later
      </Button>
      <Button {...args} intent="tertiary">
        View details
      </Button>
      <Button {...args} intent="destructive">
        Cancel booking
      </Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="docs-row">
      <Button {...args} size="xs">
        Extra small
      </Button>
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="docs-row">
      <Button {...args} iconLeft={<Plus />}>
        Add traveller
      </Button>
      <Button {...args} intent="secondary" iconRight={<ArrowRight />}>
        Next step
      </Button>
      <Button {...args} intent="destructive" iconLeft={<Trash />}>
        Remove
      </Button>
    </div>
  ),
};

export const IconOnly: Story = {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  render: ({ children, iconLeft, iconRight, ...args }) => (
    <div className="docs-row">
      <IconButton {...args} size="xs" icon={<ArrowLeft />} aria-label="Previous photo" />
      <IconButton {...args} size="sm" icon={<ArrowRight />} aria-label="Next photo" />
      <IconButton
        {...args}
        size="md"
        intent="secondary"
        icon={<Plus />}
        aria-label="Add traveller"
      />
      <IconButton
        {...args}
        size="lg"
        intent="tertiary"
        icon={<Trash />}
        aria-label="Remove traveller"
      />
    </div>
  ),
};

export const Loading: Story = {
  args: { loading: true, children: 'Sending enquiry' },
};

export const Disabled: Story = {
  render: (args) => (
    <div className="docs-row">
      <Button {...args} intent="primary" disabled>
        Book now
      </Button>
      <Button {...args} intent="secondary" disabled>
        Save for later
      </Button>
      <Button {...args} intent="tertiary" disabled>
        View details
      </Button>
      <Button {...args} intent="destructive" disabled>
        Cancel booking
      </Button>
    </div>
  ),
};

const intents = ['primary', 'secondary', 'tertiary', 'destructive'] as const;
const sizes = ['xs', 'sm', 'md', 'lg'] as const;
const resting = [
  { name: 'Default', props: {} },
  { name: 'Loading', props: { loading: true } },
  { name: 'Disabled', props: { disabled: true } },
] as const;

/**
 * Every intent, size and resting state, labelled and icon-only, so the Accessibility panel
 * checks them all at once. Hover, pressed and focus are checked in a real browser by the
 * variant audit on the docs site (Button, Accessibility tab).
 */
export const AllVariants: Story = {
  name: 'All variants',
  parameters: { controls: { disable: true }, layout: 'padded' },
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {intents.map((intent) => (
        <section key={intent} style={{ display: 'grid', gap: 12 }}>
          <h3 style={{ margin: 0, textTransform: 'capitalize' }}>{intent}</h3>
          {resting.map((state) => (
            <div key={state.name} className="docs-row" style={{ alignItems: 'center' }}>
              <span style={{ width: 72, fontSize: 13 }}>{state.name}</span>
              {sizes.map((size) => (
                <Button key={size} intent={intent} size={size} iconLeft={<Plus />} {...state.props}>
                  Send enquiry
                </Button>
              ))}
              {sizes.map((size) => (
                <IconButton
                  key={`icon-${size}`}
                  intent={intent}
                  size={size}
                  icon={<ArrowRight />}
                  aria-label="Next step"
                  {...state.props}
                />
              ))}
            </div>
          ))}
        </section>
      ))}
    </div>
  ),
};

/** The same stylesheet renders plain HTML, for PHP and other server-rendered pages. */
export const HtmlMarkup: Story = {
  name: 'HTML markup',
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      className="docs-row"
      dangerouslySetInnerHTML={{
        __html: `
<button class="cai-button cai-button--primary cai-button--md" type="button">
  <span class="cai-button__label">Book now</span>
</button>
<button class="cai-button cai-button--secondary cai-button--md" type="button" aria-busy="true" aria-disabled="true">
  <span class="cai-button__spinner" aria-hidden="true"></span>
  <span class="cai-button__label">Sending enquiry</span>
</button>
<button class="cai-button cai-button--tertiary cai-button--md" type="button" disabled>
  <span class="cai-button__label">View details</span>
</button>`,
      }}
    />
  ),
};
