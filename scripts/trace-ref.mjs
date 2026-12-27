// Which account does a licence reference from a leaked page belong to?
//   npx wrangler d1 execute backdrive --remote --json --command "SELECT id FROM user" > users.json
//   BETTER_AUTH_SECRET=... node scripts/trace-ref.mjs <ref> users.json
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';

const [ref, file] = process.argv.slice(2);
const secret = process.env.BETTER_AUTH_SECRET;
if (!ref || !file || !secret) { console.error('usage: BETTER_AUTH_SECRET=... node scripts/trace-ref.mjs <ref> users.json'); process.exit(2); }
const ids = JSON.parse(readFileSync(file, 'utf8')).flatMap((r) => r.results ?? []).map((r) => r.id);
const found = ids.find((id) => createHmac('sha256', secret).update(`reader:${id}`).digest('hex').startsWith(ref));
console.log(found ?? 'no account matches');
