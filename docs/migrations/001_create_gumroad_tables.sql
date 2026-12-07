-- Migration: 001_create_gumroad_tables.sql
-- Creates tables for Gumroad product synchronization and storage.

-- Table: gumroad_products
-- Stores synchronized Gumroad products with variants and raw API response.
CREATE TABLE IF NOT EXISTS gumroad_products (
  gumroad_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price BIGINT,
  currency VARCHAR(10),
  preview_url TEXT,
  permalink TEXT,
  short_url TEXT,
  variants JSONB NOT NULL DEFAULT '[]'::jsonb,
  raw_product JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index on is_active for fast filtering of active products.
CREATE INDEX IF NOT EXISTS idx_gumroad_products_is_active
  ON gumroad_products(is_active);

-- Index on synced_at for ordering by last sync.
CREATE INDEX IF NOT EXISTS idx_gumroad_products_synced_at
  ON gumroad_products(synced_at);

-- Index on name for search support.
CREATE INDEX IF NOT EXISTS idx_gumroad_products_name
  ON gumroad_products(name);

-- Table: gumroad_sync_state
-- Tracks synchronization state. Only one row with id = 1.
CREATE TABLE IF NOT EXISTS gumroad_sync_state (
  id SMALLINT PRIMARY KEY DEFAULT 1,
  last_attempt_at TIMESTAMPTZ,
  last_success_at TIMESTAMPTZ,
  last_error TEXT
);

-- Initialize the sync state row if it does not exist.
INSERT INTO gumroad_sync_state (id, last_attempt_at, last_success_at, last_error)
VALUES (1, NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;
