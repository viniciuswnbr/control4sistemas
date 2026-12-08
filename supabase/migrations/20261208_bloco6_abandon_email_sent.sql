-- Control 4 Sistemas — Bloco 6
-- Adiciona flag abandon_email_sent em ct4_pending_stores para recuperação automática de abandono (2h)

alter table if exists public.ct4_pending_stores
  add column if not exists abandon_email_sent boolean not null default false;

create index if not exists idx_ct4_pending_stores_abandon_status
  on public.ct4_pending_stores (status, abandon_email_sent, created_at desc);

grant select, insert, update on public.ct4_pending_stores to anon, authenticated;
