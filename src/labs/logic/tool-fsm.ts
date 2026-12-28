/** The state machine of the state-machines lesson. tests/unit/tool-fsm.test.ts checks it against lesson-code/state-machines/. */
export type State = 'IDLE' | 'DRIVING' | 'ARRIVED' | 'FAULT';
export type Event = 'start' | 'far' | 'near' | 'quiet' | 'stop' | 'reset';
export type Table = 'careful' | 'careless';

export const TIMEOUT_MS = 500;
export const QUIET_MS = 300;

/** Only the listed pairs change anything; every other event is ignored. */
export const RULES: Record<string, State> = {
  'IDLE start': 'DRIVING',
  'DRIVING near': 'ARRIVED',
  'DRIVING stop': 'IDLE',
  'DRIVING timeout': 'FAULT',
  'ARRIVED reset': 'IDLE',
  'FAULT reset': 'IDLE',
};

export interface Step { event: Event | 'timeout'; from: State; to: State }
export function run(events: Event[], table: Table = 'careful', timeout = true) {
  const rules: Record<string, State> = table === 'careless' ? { ...RULES, 'FAULT reset': 'DRIVING' } : RULES;
  const trace: Step[] = [];
  let state = 'IDLE' as State, silent = 0;
  const send = (event: Event | 'timeout') => {
    const to = rules[`${state} ${event}`] ?? state;
    if (to !== state) silent = 0;
    trace.push({ event, from: state, to });
    state = to;
  };
  for (const event of events) {
    send(event);
    if (event === 'far' || event === 'near') silent = 0;
    if (event === 'quiet' && state === 'DRIVING') {
      silent += QUIET_MS;
      if (timeout && silent >= TIMEOUT_MS) send('timeout');
    }
  }
  return { state, silent, trace };
}
