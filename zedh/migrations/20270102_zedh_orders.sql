-- ZEDH — stockage commandes SumUp
-- Migration préparatoire : NE PAS appliquer avant d'avoir choisi une base dédiée ZEDH.
-- Accès prévu exclusivement depuis les fonctions serveur via la clé service_role.
create extension if not exists pgcrypto;

create table if not exists public.zedh_orders (
  id uuid primary key default gen_random_uuid(),
  public_order_number text not null unique,
  checkout_reference text not null unique,
  sumup_checkout_id text unique,
  currency text not null default 'EUR' check (currency = 'EUR'),
  amount_cents integer not null check (amount_cents between 1 and 50000),
  status text not null default 'pending'
    check (status in ('pending','paid','failed','expired','cancelled','review')),
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  customer_email text,
  customer_name text,
  shipping_address jsonb,
  payment_provider text not null default 'sumup',
  payment_environment text not null default 'sandbox'
    check (payment_environment in ('sandbox','production')),
  sumup_status text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists zedh_orders_created_at_idx
  on public.zedh_orders (created_at desc);
create index if not exists zedh_orders_status_idx
  on public.zedh_orders (status);

create table if not exists public.zedh_payment_events (
  id uuid primary key default gen_random_uuid(),
  provider_event_id text unique,
  order_id uuid references public.zedh_orders(id) on delete restrict,
  sumup_checkout_id text not null,
  event_type text not null,
  verified_status text,
  payload_digest text,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_result text
);

create index if not exists zedh_payment_events_checkout_idx
  on public.zedh_payment_events (sumup_checkout_id);

alter table public.zedh_orders enable row level security;
alter table public.zedh_payment_events enable row level security;
-- Aucune policy anon/authenticated : refus par défaut.
-- Le backend utilise uniquement SUPABASE_SERVICE_ROLE_KEY, jamais exposée au navigateur.
