/** The virtual Uno runs the committed .hex files, and every lab mission can be passed with what they really do. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as blink from '../../src/labs/goals/uno-blink';
import * as pins from '../../src/labs/goals/uno-pins';
import * as torn from '../../src/labs/goals/uno-torn';
import * as adc from '../../src/labs/goals/uno-adc';
import * as bus from '../../src/labs/goals/uno-bus';
import * as enc from '../../src/labs/goals/uno-enc';
import * as servo from '../../src/labs/goals/uno-servo';
import * as loop from '../../src/labs/goals/uno-loop';
import { AdcRig } from '../../src/labs/logic/uno-adc';
import { BlinkRig } from '../../src/labs/logic/uno-blink';
import { BusRig } from '../../src/labs/logic/uno-bus';
import { EncoderRig } from '../../src/labs/logic/uno-enc';
import { LoopRig } from '../../src/labs/logic/uno-loop';
import { PinsRig } from '../../src/labs/logic/uno-pins';
import { ServoRig } from '../../src/labs/logic/uno-servo';
import { TornRig } from '../../src/labs/logic/uno-torn';
import { received } from '../../src/labs/logic/uno';

const hex = (path: string) => readFileSync(`lesson-code/${path}.hex`, 'utf8');

it('was built from the programs as they are now', () => {
  const header = readFileSync('lesson-code/_uno/uno.h', 'utf8');
  const built = JSON.parse(readFileSync('lesson-code/_uno/hashes.json', 'utf8')) as Record<string, string>;
  const now = Object.fromEntries(readdirSync('lesson-code').filter((d) => !d.startsWith('_'))
    .flatMap((d) => readdirSync(`lesson-code/${d}`).filter((f) => /^uno_.*\.cpp$/.test(f)).map((f) => `${d}/${f}`))
    .map((f) => [f, createHash('sha256').update(header).update(readFileSync(`lesson-code/${f}`)).digest('hex')]));
  expect(built, 'run `npm run firmware`').toEqual(now);
});

describe('virtual Uno', { timeout: 60_000 }, () => {
  it('delay() misses presses, the clock does not, and the watchdog restarts a hang', () => {
    const state = (program: string, r: BlinkRig) => ({ program, seen: r.seen, missed: r.missed, unplugged: r.unplugged, still: r.still, resets: r.uno.resets, recovered: r.recovered });
    const press = (r: BlinkRig, wait: number) => { r.run(wait); r.press(); r.run(1600); };

    const slow = new BlinkRig(hex('firmware/uno_delay'));
    expect(blink.met(state('delay', slow))).toEqual([]);
    for (let i = 0; i < 4; i++) press(slow, 130);
    expect(blink.met(state('delay', slow))).toContain('missed');

    const fast = new BlinkRig(hex('firmware/uno_millis'));
    for (let i = 0; i < 3; i++) press(fast, 130);
    expect([fast.seen, fast.missed]).toEqual([3, 0]);
    expect(blink.met(state('millis', fast))).toContain('caught');

    const stuck = new BlinkRig(hex('firmware/uno_stuck'));
    stuck.run(600); stuck.plug(false); stuck.run(3000);
    expect(blink.met(state('stuck', stuck))).toContain('frozen');

    const dog = new BlinkRig(hex('firmware/uno_watchdog'));
    dog.run(600);
    expect(dog.uno.resets).toBe(0);
    dog.plug(false); dog.run(2500);
    expect(dog.uno.resets).toBeGreaterThan(0);
    dog.plug(true); dog.run(1500);
    expect(blink.met(state('watchdog', dog))).toContain('revived');
  });

  it('a floating pin flickers, a pull-up holds, and analogWrite sets the duty', () => {
    const state = (program: string, r: PinsRig) => ({ program, down: r.down, presses: r.presses, flickers: r.flickers, quiet: r.quiet, led: r.led, duty: r.duty, settled: r.settled });
    const loose = new PinsRig(hex('gpio-pwm/uno_floating'));
    loose.run(1000);
    expect(pins.met(state('floating', loose))).toContain('floating');

    const held = new PinsRig(hex('gpio-pwm/uno_pullup'));
    held.run(100); held.button(true); held.run(100);
    expect(held.led).toBe(true);
    held.button(false); held.run(1500);
    expect(pins.met(state('pullup', held))).toEqual(['fixed']);

    const fade = new PinsRig(hex('gpio-pwm/uno_fade'), 25);
    fade.run(1500);
    expect(fade.duty).toBeCloseTo(0.25, 1);
    expect(pins.met(state('fade', fade))).toContain('quarter');
  });

  it('tears an unprotected 16-bit reading, and only that one', () => {
    const run = (program: 'unsafe' | 'safe' | 'slow', rate: number, ms: number) => {
      const r = new TornRig(hex(`interrupts-timers/uno_${program}`), rate);
      r.run(ms);
      return { program, rate, ms: r.uno.ms, torn: r.torn.length, lost: r.lost };
    };
    const unsafe = run('unsafe', 20000, 4000);
    expect(torn.met(unsafe)).toEqual(['torn']);
    const safe = run('safe', 20000, 4000);
    expect([safe.torn, safe.lost < 5]).toEqual([0, true]);
    expect(torn.met(safe)).toEqual(['clean']);
    expect(torn.met(run('slow', 5000, 500))).toEqual(['lost']);
  });

  it('turns volts into steps, and shows the whole-number bug', () => {
    const state = (program: string, r: AdcRig) => ({ program, volts: r.volts, loose: r.loose, reading: r.reading, shown: r.shown, spread: r.spread });
    const r = new AdcRig(hex('analogue-signals/uno_read'), 2.5);
    r.run(500);
    expect(Math.abs(r.reading - 512)).toBeLessThan(3);
    expect(adc.met(state('read', r))).toEqual(['half']);
    r.set(2.5, true); r.run(2000);
    expect(adc.met(state('read', r))).toContain('wander');
    const bug = new AdcRig(hex('analogue-signals/uno_intmath'), 2.9);
    bug.run(500);
    expect(adc.met(state('intmath', bug))).toEqual(['bug']);
  });

  it('garbles text at the wrong speed and talks to a sensor over I2C', () => {
    const state = (program: string, r: BusRig) => ({ program, garbled: r.garbled, temp: r.temp, silent: r.silent, found: r.found });
    const hello = new BusRig(hex('serial-buses/uno_hello'));
    hello.run(1200);
    expect(hello.screen).toContain('hello robot\n');
    hello.set(19200, true); hello.run(1200);
    expect(hello.screen).not.toContain('hello');
    expect(bus.met(state('hello', hello))).toEqual(['garbled']);
    for (const [file, program, task] of [['temp', 'temp', 'read'], ['wrong', 'wrong', 'silent'], ['scan', 'scan', 'found']]) {
      const r = new BusRig(hex(`serial-buses/uno_${file}`));
      r.run(2500);
      expect(bus.met(state(program!, r)), r.screen).toEqual([task]);
    }
    expect(received([65], 9600, 9700)).toBe('A');
  });

  it('loses encoder counts when it only looks now and then', () => {
    const turn = (program: 'poll' | 'irq', speed: number) => {
      const r = new EncoderRig(hex(`encoders/uno_${program}`));
      r.turn(speed); r.run(1400);
      return { program, speed, turning: r.turning, true: r.true, position: r.position };
    };
    expect(enc.met(turn('poll', 1500))).toEqual(['lose']);
    expect(turn('poll', 200).position).toBe(200);
    expect(enc.met(turn('irq', 1500))).toEqual(['keep']);
    expect(enc.met(turn('irq', -500))).toEqual(['keep', 'back']);
  });

  it('sets a servo by pulse width', () => {
    const at = (program: 'angle' | 'half' | 'wide', knob: number) => {
      const r = new ServoRig(hex(`steppers-servos/uno_${program}`), knob);
      r.run(600);
      return { program, knobAt: r.knobAt, angle: r.angle, stalled: r.stalled, settled: r.settled, pulse: r.pulse };
    };
    expect(Math.abs(at('angle', 49).pulse - 1490)).toBeLessThan(5);
    expect(servo.met(at('angle', 49))).toEqual(['centre']);
    expect(servo.met(at('half', 90))).toEqual(['half']);
    expect(servo.met(at('wide', 100))).toEqual(['wide']);
  });

  it('runs a 10 ms loop late only when printing cannot keep up', () => {
    const at = (print: 'none' | 'short' | 'long', fast: boolean) => {
      const r = new LoopRig(hex('realtime-loops/uno_tick'), print, fast);
      r.run(2000);
      return { print, fast, ticks: r.ticks, worst: r.worst };
    };
    expect(loop.met(at('none', false))).toEqual([]);
    expect(loop.met(at('short', false))).toEqual(['short']);
    expect(loop.met(at('long', false))).toEqual(['late']);
    expect(loop.met(at('long', true))).toEqual(['fast']);
  });
});

it('keeps the programs of paid labs inside the paid files', async () => {
  // @ts-expect-error a plain script, without types
  const { paidLabFiles } = await import('../../scripts/paid-labs.mjs');
  const paid = [...(paidLabFiles() as Set<string>)];
  expect(paid.filter((f) => f.endsWith('uno_delay.hex?raw'))).toHaveLength(1);
});
