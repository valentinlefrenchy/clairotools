-- ZEDH — Cloudflare D1 schema (database binding: ZEDH_ORDERS_DB)
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  public_token_hash TEXT NOT NULL UNIQUE,
  checkout_reference TEXT NOT NULL UNIQUE,
  sumup_checkout_id TEXT UNIQUE,
  amount_cents INTEGER NOT NULL CHECK(amount_cents BETWEEN 1 AND 50000),
  currency TEXT NOT NULL CHECK(currency = 'EUR'),
  items_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK(status IN ('pending','paid','failed','expired','cancelled','review')),
  sumup_status TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  paid_at TEXT
);
CREATE INDEX IF NOT EXISTS orders_status_created_idx ON orders(status, created_at DESC);
CREATE TABLE IF NOT EXISTS payment_events (
  event_key TEXT PRIMARY KEY,
  checkout_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  received_at TEXT NOT NULL,
  processed_at TEXT,
  result TEXT
);
CREATE INDEX IF NOT EXISTS payment_events_checkout_idx ON payment_events(checkout_id);
