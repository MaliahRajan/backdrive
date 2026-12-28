import { navigate, type Settings } from '../logic/nav';

export const tasks = [
  { id: 'detour', task: 'Put the box in the right-hand room and still reach the goal without scraping anything.' },
  { id: 'scrape', task: 'Break it: find settings that reach the goal but scrape something on the way.' },
  { id: 'ghost', task: 'A box that has gone is still in the costmap across the doorway. Reach the goal anyway.' },
];
export function met(s: Settings & { active: boolean; sent: boolean }): string[] {
  if (!s.active || !s.sent) return [];
  const t = navigate(s);
  return [s.box === 'open' && t.arrived && !t.scraped && 'detour', t.arrived && t.scraped && 'scrape', s.box === 'gone' && t.arrived && 'ghost'].filter(Boolean) as string[];
}
