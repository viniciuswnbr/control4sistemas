-- Bloco 4: Multi-produto (product_code) e Feedback / Feature Requests (ct4_feature_requests)
-- Execute no Supabase SQL Editor (projeto eyinimyrycqaafupkaaa)

alter table if exists public.ct4_pending_stores
  add column if not exists product_code text not null default 'vitrine-express';

create index if not exists idx_ct4_pending_stores_product_code
  on public.ct4_pending_stores (product_code);

create table if not exists public.ct4_feature_requests (
  id uuid primary key default gen_random_uuid(),
  store_slug text not null,
  title text not null,
  description text,
  category text default 'melhoria',
  votes integer not null default 1,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create index if not exists idx_ct4_feature_requests_votes
  on public.ct4_feature_requests (votes desc, created_at desc);

alter table public.ct4_feature_requests enable row level security;

drop policy if exists "Allow anon read ct4_feature_requests" on public.ct4_feature_requests;
create policy "Allow anon read ct4_feature_requests"
  on public.ct4_feature_requests
  for select
  to anon, authenticated
  using (true);
