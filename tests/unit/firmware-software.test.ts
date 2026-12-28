import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { load, schedule } from '../../src/labs/logic/realtime';
import { motorAfterHang, watch } from '../../src/labs/logic/firmware';
import { busy, interrupted, polled, sent } from '../../src/labs/logic/interrupts';
import { CHANGES, deploy, rollback, start } from '../../src/labs/logic/deploy';
import { met as metS, tasks as tS } from '../../src/labs/goals/fw-schedule';
import { met as metB, tasks as tB } from '../../src/labs/goals/fw-blink';
import { met as metC, tasks as tC } from '../../src/labs/goals/fw-count';
import { met as metD, tasks as tD, type State as D } from '../../src/labs/goals/fw-deploy';

const out = (file: string) => readFileSync(`lesson-code/${file}.out`, 'utf8');
const all = (t: { id: string }[]) => t.map((x) => x.id).sort();

describe('Microcontroller software labs match their programs', () => {
  it('schedules the three jobs', () => {
    for (const [motor, sensor, log] of [[2, 3, 5], [2, 3, 20], [4, 8, 30]] as const) {
      const a = schedule({ mode: 'finish', motor, sensor, log }).missed, b = schedule({ mode: 'priority', motor, sensor, log }).missed;
      const row = out('realtime-loops/02_schedule.py').split('\n').find((r) => r.startsWith(`[${motor}, ${sensor}, ${log}]`))!;
      expect(row).toContain(`[${a.join(', ')}]`);
      expect(row).toContain(`[${b.join(', ')}]`);
      expect(row).toContain(`${load({ mode: 'finish', motor, sensor, log })}%`);
    }
  });
  it('watches the button and the hang', () => {
    expect(watch({ method: 'delay', half: 500, press: 400, length: 300 }).seen).toBeNull();
    expect(watch({ method: 'clock', half: 500, press: 400, length: 300 }).seen).toBe(400);
    expect(out('firmware/01_blink.sh')).toContain('delay: seen at -1');
    expect(out('firmware/02_watchdog.sh')).toContain(`with watchdog: ${2000 + motorAfterHang({ watchdog: true, stuckAt: 2000 })}`);
    for (const n of ['01_blink', '02_watchdog']) expect(out(`firmware/${n}.cpp`)).toBe(out(`firmware/${n}.sh`));
  });
  it('counts pulses', () => {
    for (const rate of [20, 90, 100, 500, 2000]) {
      const row = out('interrupts-timers/01_count.py').split('\n').find((r) => r.trim().startsWith(`${rate} `))!;
      expect(row.trim().split(/\s+/).map(Number)).toEqual([rate, sent(rate), polled({ rate, loopMs: 10, isr: 10 }), interrupted({ rate, loopMs: 10, isr: 10 }), interrupted({ rate, loopMs: 10, isr: 1500 })]);
    }
    expect(out('interrupts-timers/02_torn.cpp')).toBe(out('interrupts-timers/02_torn.sh'));
  });
  it('ships and rolls back', () => {
    for (const [change, name] of [['message', 'new message'], ['rule', 'new rule'], ['setting', 'settings file']] as const) {
      const row = out('testing-deployment/03_ship.py').split('\n').find((r) => r.startsWith(name))!;
      expect(row).toContain(CHANGES[change].tests ? 'pass' : 'FAIL');
      expect(row.includes('will not start')).toBe(!CHANGES[change].starts);
    }
    expect(rollback(deploy(start, 'setting', false)).running).toBe('setting');
    expect(rollback(deploy(start, 'setting', true)).running).toBe('old');
  });
});

describe('Missions need an action and can all be passed', () => {
  it('schedule', () => {
    const passed = new Set<string>();
    for (const mode of ['finish', 'priority'] as const) for (let motor = 1; motor <= 8; motor++) for (let sensor = 1; sensor <= 12; sensor++) for (let log = 1; log <= 60; log++) for (const guess of ['none', 'motor', 'log'] as const) metS({ mode, motor, sensor, log, guess, ran: true }).forEach((i) => passed.add(i));
    expect([...passed].sort()).toEqual(all(tS));
    expect(metS({ mode: 'finish', motor: 2, sensor: 3, log: 5, guess: 'none', ran: true })).toEqual([]);
    expect(metS({ mode: 'finish', motor: 2, sensor: 3, log: 20, guess: 'motor', ran: false })).toEqual([]);
  });
  it('blink', () => {
    const passed = new Set<string>();
    for (const method of ['delay', 'clock'] as const) for (let press = 100; press <= 1500; press += 50) for (let length = 20; length <= 800; length += 20) for (const stuck of [false, true]) for (const watchdog of [false, true]) metB({ method, half: 500, press, length, stuck, watchdog, ran: true }).forEach((i) => passed.add(i));
    expect([...passed].sort()).toEqual(all(tB));
    expect(metB({ method: 'delay', half: 500, press: 400, length: 300, stuck: false, watchdog: false, ran: true })).toEqual([]);
    expect(metB({ method: 'delay', half: 500, press: 400, length: 400, stuck: true, watchdog: true, ran: true })).toEqual([]);
  });
  it('count', () => {
    const passed = new Set<string>();
    for (const method of ['poll', 'irq'] as const) for (const rate of [20, 500, 1000, 2000]) for (const loopMs of [1, 5, 10]) for (const isr of [10, 500, 3000]) metC({ method, rate, loopMs, isr, ran: true }).forEach((i) => passed.add(i));
    expect([...passed].sort()).toEqual(all(tC));
    expect(metC({ method: 'poll', rate: 20, loopMs: 10, isr: 10, ran: true })).toEqual([]);
    expect(busy({ rate: 2000, loopMs: 10, isr: 1500 })).toBeLessThanOrEqual(100);
  });
  it('deploy', () => {
    const base: D = { ...start, change: 'message', keep: false, last: '', rescued: false };
    expect(metD(base)).toEqual([]);
    expect(metD({ ...base, change: 'rule', tested: 'rule', last: 'test' })).toEqual(['caught']);
    expect(metD({ ...base, change: 'setting', tested: 'setting', running: 'setting', last: 'deploy' })).toEqual(['escaped']);
    expect(metD({ ...base, last: 'rollback', rescued: true })).toEqual(['back']);
    expect(all(tD)).toEqual(['back', 'caught', 'escaped']);
  });
});
