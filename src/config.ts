import { PRICE } from './lib/access';

export const site = {
  name: 'Backdrive',
  /** Second half is set in italic. */
  wordmark: ['back', 'drive'],
  tagline: 'Move it until you get it.',
  description: 'Hands-on robotics: interactive lessons with every step shown, a walking robot you can drive in your browser, and build guides using open-source tools.',
  features: { accounts: true, payments: true },
};

/** Shown on the home page and /pricing. The price itself lives in src/lib/access.ts. */
export const plans: { name: string; price: string; period: string; line: string; points: string[] }[] = [
  {
    name: 'Free', price: 'No cost', period: 'no account needed', line: 'Start building today.',
    points: ['The first two lessons of every module', 'The Duck Lab', 'Daily practice and the glossary', 'An account syncs your progress'],
  },
  {
    name: 'Full access', price: PRICE.label, period: 'once, no subscription', line: 'The whole course.',
    points: ['Every lesson in every module', 'Every lab and project guide', 'Everything in Free'],
  },
];
