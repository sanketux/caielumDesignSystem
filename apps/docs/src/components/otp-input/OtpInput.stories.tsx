import { OtpInput, type OtpInputStatus } from '@caielum/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';

const PROMPT = 'Enter the code sent to +91 98220 00000.';

const meta = {
  title: 'Components/OTP input',
  component: OtpInput,
  parameters: { layout: 'centered' },
  args: {
    prompt: PROMPT,
    onChangeNumber: () => {},
    message: 'The code expires in 10 minutes.',
    countdown: 'Resend in 23s',
    status: 'default',
  },
} satisfies Meta<typeof OtpInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: '482' } };
export const Verifying: Story = {
  args: { defaultValue: '482913', status: 'verifying', message: 'Checking the code' },
};
export const Error: Story = {
  args: {
    defaultValue: '482913',
    status: 'error',
    message: 'That code is not right. Check it, or ask for a new one.',
    onResend: () => {},
  },
};
export const Success: Story = {
  args: { defaultValue: '482913', status: 'success', message: 'Verified.', countdown: undefined },
};
export const Disabled: Story = {
  args: { disabled: true, message: 'Enter your mobile number first.', countdown: undefined },
};
export const NoPrompt: Story = {
  name: 'No prompt',
  args: { prompt: undefined, onChangeNumber: undefined, label: 'Verification code' },
};

/** The whole flow: 482913 is the right code. The countdown runs to Resend code. */
export const Flow: Story = {
  render: function Flow() {
    const [code, setCode] = useState('');
    const [status, setStatus] = useState<OtpInputStatus>('default');
    const [seconds, setSeconds] = useState(30);
    useEffect(() => {
      if (seconds <= 0 || status === 'success') return undefined;
      const tick = setTimeout(() => setSeconds(seconds - 1), 1000);
      return () => clearTimeout(tick);
    }, [seconds, status]);
    const messages: Record<OtpInputStatus, string> = {
      default: 'The code expires in 10 minutes.',
      verifying: 'Checking the code',
      error: 'That code is not right. Check it, or ask for a new one.',
      success: 'Verified.',
    };
    return (
      <OtpInput
        value={code}
        onChange={(next) => {
          setCode(next);
          if (status === 'error') setStatus('default');
        }}
        onComplete={(full) => {
          setStatus('verifying');
          setTimeout(() => setStatus(full === '482913' ? 'success' : 'error'), 1200);
        }}
        status={status}
        prompt={PROMPT}
        onChangeNumber={() => {}}
        message={messages[status]}
        countdown={seconds > 0 && status !== 'success' ? `Resend in ${seconds}s` : undefined}
        onResend={
          seconds <= 0 || status === 'error'
            ? () => {
                setCode('');
                setStatus('default');
                setSeconds(30);
              }
            : undefined
        }
      />
    );
  },
};
