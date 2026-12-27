/** Writes migrations/0001_auth.sql from Better Auth's own schema. Run: node scripts/make-auth-schema.mjs */
import { DatabaseSync } from 'node:sqlite';
import { writeFileSync } from 'node:fs';
import { getMigrations } from 'better-auth/db/migration';

const { compileMigrations } = await getMigrations({ database: new DatabaseSync(':memory:'), emailAndPassword: { enabled: true } });
writeFileSync('migrations/0001_auth.sql', `${await compileMigrations()}\n`);
