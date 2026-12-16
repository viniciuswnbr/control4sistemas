-- Central Licenses: trava de licenca online para Central WhatsApp, Central Social e Central E-mails
-- Projeto Supabase: eyinimyrycqaafupkaaa

create table if not exists public.ct4_licenses (
  id uuid primary key default gen_random_uuid(),
  license_key text not null unique,
  customer_name text not null,
  customer_email text not null,
  product_code text not null default 'central-whatsapp',
  plan text not null default 'mensal',
  status text not null default 'active',
  max_sessions integer not null default 15,
  max_machines integer not null default 2,
  machine_ids text[] not null default '{}',
  expires_at timestamptz,
  hotmart_transaction text,
  hotmart_subscriber_code text,
  notes text,
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ct4_licenses_email
  on public.ct4_licenses (customer_email);

create index if not exists idx_ct4_licenses_product_status
  on public.ct4_licenses (product_code, status);

create index if not exists idx_ct4_licenses_hotmart_tx
  on public.ct4_licenses (hotmart_transaction);

-- Seed inicial dos assinantes ja cadastrados (Kevin vitalicio e Marina mensal)
insert into public.ct4_licenses (
  license_key,
  customer_name,
  customer_email,
  product_code,
  plan,
  status,
  max_sessions,
  max_machines,
  expires_at,
  notes
) values
  (
    'CT4W-KEVN-2026-VIT1',
    'Kevin',
    'kevinsantosribeiro@outlook.com',
    'central-whatsapp',
    'vitalicio',
    'active',
    30,
    3,
    null,
    'Contrato vitalicio com envio automatico (sem cobranca/mensalidade)'
  ),
  (
    'CT4W-MARN-2026-MEN1',
    'Marina',
    'marinacabrini3@gmail.com',
    'central-whatsapp',
    'mensal',
    'active',
    30,
    2,
    now() + interval '35 days',
    'Assinante mensalidade ativa'
  )
on conflict (license_key) do nothing;

alter table public.ct4_licenses disable row level security;
grant all on table public.ct4_licenses to anon, authenticated, service_role;
