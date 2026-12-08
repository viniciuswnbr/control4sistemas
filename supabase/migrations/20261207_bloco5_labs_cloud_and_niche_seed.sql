-- Bloco 5: Nuvem Multi-Produto para o Labs (ct4_app_records)
-- Execute no Supabase SQL Editor (projeto eyinimyrycqaafupkaaa)

CREATE TABLE IF NOT EXISTS public.ct4_app_records (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  store_slug text NOT NULL,
  product_code text NOT NULL,
  record_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ct4_app_records_lookup
  ON public.ct4_app_records (store_slug, product_code, record_type);

ALTER TABLE public.ct4_app_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow service role full access ct4_app_records" ON public.ct4_app_records;
CREATE POLICY "Allow service role full access ct4_app_records"
  ON public.ct4_app_records
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
