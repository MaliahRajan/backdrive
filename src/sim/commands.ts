/** A stand-in for the voice model: turns a typed sentence into a tool call, then checks the
 *  call the way a robot must before moving. No API and no network is involved. */
export interface ToolCall { name: string; arguments: Record<string, unknown> }

export const TOOLS = [
  { type: 'function', name: 'walk', description: 'Walk for a few seconds.', parameters: { type: 'object', properties: { direction: { type: 'string', enum: ['forward', 'back', 'left', 'right'] }, seconds: { type: 'integer', minimum: 1, maximum: 6 } }, required: ['direction', 'seconds'], additionalProperties: false }, strict: true },
  { type: 'function', name: 'turn', description: 'Turn on the spot for a few seconds.', parameters: { type: 'object', properties: { direction: { type: 'string', enum: ['left', 'right'] }, seconds: { type: 'integer', minimum: 1, maximum: 4 } }, required: ['direction', 'seconds'], additionalProperties: false }, strict: true },
  { type: 'function', name: 'stop', description: 'Stop moving.', parameters: { type: 'object', properties: {}, required: [], additionalProperties: false }, strict: true },
];

const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

/** Keyword matching only. Returns null when there is nothing to act on. */
export function interpret(text: string): ToolCall | null {
  const t = text.toLowerCase();
  if (/\b(stop|halt|freeze)\b/.test(t)) return { name: 'stop', arguments: {} };
  const said = t.match(/\b(\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten)\b/)?.[1];
  const seconds = said ? (WORDS[said] ?? Number(said)) : undefined;
  const direction = /\b(forward|ahead)\b/.test(t) ? 'forward' : /\b(back|backward|backwards)\b/.test(t) ? 'back' : /\bleft\b/.test(t) ? 'left' : /\bright\b/.test(t) ? 'right' : null;
  if (/\b(turn|spin|rotate)\b/.test(t)) {
    const side = /\bright\b/.test(t) ? 'right' : 'left';
    return { name: 'turn', arguments: { direction: side, seconds: seconds ?? 2 } };
  }
  if (/\b(walk|go|move|step|come)\b/.test(t)) return { name: 'walk', arguments: { direction: direction ?? 'forward', seconds: seconds ?? 3 } };
  return null;
}

/** Returns why a call must be refused, or null if it is safe to run. Never clamps silently. */
export function reject(call: ToolCall): string | null {
  const tool = TOOLS.find((x) => x.name === call.name);
  if (!tool) return `unknown tool "${call.name}"`;
  const props = tool.parameters.properties as Record<string, { type: string; enum?: string[]; minimum?: number; maximum?: number }>;
  for (const k of Object.keys(call.arguments)) if (!props[k]) return `unexpected argument "${k}"`;
  for (const k of tool.parameters.required as string[]) if (!(k in call.arguments)) return `missing argument "${k}"`;
  for (const [k, rule] of Object.entries(props)) {
    const v = call.arguments[k];
    if (rule.enum && !rule.enum.includes(v as string)) return `${k} must be one of ${rule.enum.join(', ')}`;
    if (rule.type === 'integer') {
      if (!Number.isInteger(v)) return `${k} must be a whole number`;
      if ((v as number) < rule.minimum! || (v as number) > rule.maximum!) return `${k} must be ${rule.minimum} to ${rule.maximum}`;
    }
  }
  return null;
}

/** Velocity command for an accepted call, as fractions of the lab's limits. */
export function motion(call: ToolCall): { vx: number; vy: number; wz: number; seconds: number } {
  const { direction, seconds = 0 } = call.arguments as { direction?: string; seconds?: number };
  const turning = call.name === 'turn';
  return {
    vx: !turning && direction === 'forward' ? 1 : !turning && direction === 'back' ? -1 : 0,
    vy: !turning && direction === 'left' ? 1 : !turning && direction === 'right' ? -1 : 0,
    wz: turning ? (direction === 'left' ? 1 : -1) : 0,
    seconds,
  };
}
