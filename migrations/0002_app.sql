CREATE TABLE progress (user_id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE orders (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, amount INTEGER NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL, payment_id TEXT, created_at INTEGER NOT NULL);
CREATE INDEX orders_payment ON orders (payment_id);
CREATE TABLE entitlements (user_id TEXT PRIMARY KEY, order_id TEXT NOT NULL, granted_at INTEGER NOT NULL);
