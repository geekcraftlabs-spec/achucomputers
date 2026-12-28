import { neon } from "@neondatabase/serverless";

let schemaPromise: Promise<void> | null = null;

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("[DB ERROR] DATABASE_URL environment variable is missing.");
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(url);
}

export async function ensureDbSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const sql = getSql();
      console.log("[DB] Verifying Neon Postgres tables (users, password_reset_tokens, orders)...");

      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          full_name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          phone TEXT DEFAULT '',
          password_hash TEXT NOT NULL,
          street_address TEXT DEFAULT '',
          suburb TEXT DEFAULT '',
          city TEXT DEFAULT 'Johannesburg',
          province TEXT DEFAULT 'Gauteng',
          postal_code TEXT DEFAULT '',
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS password_reset_tokens (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          token_hash TEXT UNIQUE NOT NULL,
          expires_at TIMESTAMPTZ NOT NULL,
          used_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id SERIAL PRIMARY KEY,
          order_number TEXT UNIQUE NOT NULL,
          user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
          customer_email TEXT NOT NULL,
          customer_name TEXT NOT NULL,
          customer_phone TEXT NOT NULL,
          shipping_name TEXT NOT NULL,
          shipping_address TEXT NOT NULL,
          payment_method TEXT NOT NULL,
          status TEXT NOT NULL,
          order_note TEXT DEFAULT '',
          items_json JSONB NOT NULL,
          subtotal NUMERIC(12, 2) NOT NULL,
          discount NUMERIC(12, 2) NOT NULL DEFAULT 0,
          shipping_cost NUMERIC(12, 2) NOT NULL DEFAULT 0,
          total NUMERIC(12, 2) NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `;

      console.log("[DB] Schema verified cleanly.");
    })().catch((err) => {
      schemaPromise = null;
      console.error("[DB ERROR] Failed to initialize schema:", err);
      throw err;
    });
  }

  return schemaPromise;
}