import { PRICE } from './lib/access';

export const site = {
  name: 'Backdrive',
  /** Second half is set in italic. */
  wordmark: ['back', 'drive'],
  tagline: 'Move it until you get it.',
  description: 'Hands-on robotics: eleven interactive lessons, a walking robot you can drive in your browser, and build guides using open-source tools.',
  features: { accounts: true, payments: true },
};

export const modules = [
  { id: 'build', name: 'Build', em: 'it', line: 'Board, brain and muscles.', tint: '#D9B3A9', deep: '#C49A8F' },
  { id: 'simulate', name: 'Simulate', em: 'it', line: 'Physics, models and walking.', tint: '#C9BCD6', deep: '#B3A5C3' },
  { id: 'ship', name: 'Ship', em: 'it', line: 'Run it, see, learn, assemble, talk.', tint: '#A9CBC6', deep: '#8FB8B2' },
] as const;

/** Shown on the home page and /pricing. The price itself lives in src/lib/access.ts. */
export const plans: { name: string; price: string; period: string; line: string; points: string[] }[] = [
  {
    name: 'Free', price: 'No cost', period: 'no account needed', line: 'Start building today.',
    points: ['Lessons 1 to 3 and their projects', 'The Duck Lab', 'Daily practice and the glossary', 'An account syncs your progress'],
  },
  {
    name: 'Pro', price: PRICE.label, period: 'once, no subscription', line: 'The whole path.',
    points: ['All eleven lessons and their labs', 'All eleven project guides', 'Everything in Free'],
  },
];
