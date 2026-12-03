-- Tabela unificada de eventos de venda (Hotmart / Kiwify / Mercado Pago)
-- Execute no Supabase SQL Editor (projeto eyinimyrycqaafupkaaa)

create table if not exists public.sales_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_name text not null,
  status text not null,
  product_id text,
  product_name text,
  amount numeric(12, 2) default 0,
  currency text default 'BRL',
  buyer_email text,
  store_slug text,
  transaction_id text,
  raw_payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_sales_events_created_at
  on public.sales_events (created_at desc);

create index if not exists idx_sales_events_product_id
  on public.sales_events (product_id);

alter table public.sales_events enable row level security;

drop policy if exists "Allow anon read sales_events" on public.sales_events;
create policy "Allow anon read sales_events"
  on public.sales_events
  for select
  to anon, authenticated
  using (true);
