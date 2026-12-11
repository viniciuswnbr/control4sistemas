-- ============================================================================
-- CT4 Estamparia V2.0 — Blindagem Auth + RLS (user_id) nas tabelas existentes
-- ============================================================================
-- IMPORTANTE:
-- 1. As tabelas estamparia_* ja existem no banco. Este script adapta o schema
--    existente sem criar tabelas paralelas.
-- 2. Ordem obrigatoria:
--    (a) ADD COLUMN user_id / updated_at / os_meta / insumos_config
--    (b) Backfill das linhas existentes com o auth.users do cliente
--    (c) So depois ativar politicas RLS com auth.uid() = user_id e revogar anon
-- ============================================================================

-- 1. Novas colunas nas tabelas existentes
ALTER TABLE public.estamparia_tenants
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS insumos_config jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.estamparia_pedidos
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS os_meta jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.estamparia_financeiro
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.estamparia_fornecedores
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_estamparia_tenants_user_id ON public.estamparia_tenants (user_id);
CREATE INDEX IF NOT EXISTS idx_estamparia_pedidos_user_id ON public.estamparia_pedidos (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_estamparia_financeiro_user_id ON public.estamparia_financeiro (user_id, data_lancamento DESC);
CREATE INDEX IF NOT EXISTS idx_estamparia_fornecedores_user_id ON public.estamparia_fornecedores (user_id);

-- 2. Backfill automatico caso exista usuario Auth cadastrado para o cliente piloto
--    (Se ainda nao houver usuario em auth.users, crie o usuario no Supabase Auth
--     ou deixe o cliente fazer o primeiro login e rode o UPDATE abaixo com o UUID dele.)
DO $$
DECLARE
  v_owner_uid uuid;
BEGIN
  SELECT id INTO v_owner_uid
  FROM auth.users
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_owner_uid IS NOT NULL THEN
    UPDATE public.estamparia_tenants
       SET user_id = v_owner_uid
     WHERE user_id IS NULL;

    UPDATE public.estamparia_pedidos p
       SET user_id = COALESCE(t.user_id, v_owner_uid)
      FROM public.estamparia_tenants t
     WHERE p.tenant_id = t.id
       AND p.user_id IS NULL;

    UPDATE public.estamparia_financeiro f
       SET user_id = COALESCE(t.user_id, v_owner_uid)
      FROM public.estamparia_tenants t
     WHERE f.tenant_id = t.id
       AND f.user_id IS NULL;

    UPDATE public.estamparia_fornecedores s
       SET user_id = COALESCE(t.user_id, v_owner_uid)
      FROM public.estamparia_tenants t
     WHERE s.tenant_id = t.id
       AND s.user_id IS NULL;
  END IF;
END $$;

-- 3. Permissoes de tabela: apenas authenticated e service_role (anon bloqueado)
REVOKE ALL ON TABLE public.estamparia_tenants FROM anon;
REVOKE ALL ON TABLE public.estamparia_pedidos FROM anon;
REVOKE ALL ON TABLE public.estamparia_financeiro FROM anon;
REVOKE ALL ON TABLE public.estamparia_fornecedores FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.estamparia_tenants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.estamparia_pedidos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.estamparia_financeiro TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.estamparia_fornecedores TO authenticated;

GRANT ALL ON TABLE public.estamparia_tenants TO service_role;
GRANT ALL ON TABLE public.estamparia_pedidos TO service_role;
GRANT ALL ON TABLE public.estamparia_financeiro TO service_role;
GRANT ALL ON TABLE public.estamparia_fornecedores TO service_role;

GRANT USAGE, SELECT ON SEQUENCE public.estamparia_pedidos_numero_os_seq TO authenticated, service_role;

-- 4. Ativar RLS estrito por auth.uid() = user_id (removendo politicas antigas de anon/slug)
ALTER TABLE public.estamparia_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estamparia_pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estamparia_financeiro ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estamparia_fornecedores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "estamparia_tenants_select" ON public.estamparia_tenants;
DROP POLICY IF EXISTS "estamparia_tenants_owner" ON public.estamparia_tenants;
CREATE POLICY "estamparia_tenants_owner"
  ON public.estamparia_tenants
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "estamparia_pedidos_tenant_isolation" ON public.estamparia_pedidos;
DROP POLICY IF EXISTS "estamparia_pedidos_owner" ON public.estamparia_pedidos;
CREATE POLICY "estamparia_pedidos_owner"
  ON public.estamparia_pedidos
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "estamparia_financeiro_tenant_isolation" ON public.estamparia_financeiro;
DROP POLICY IF EXISTS "estamparia_financeiro_owner" ON public.estamparia_financeiro;
CREATE POLICY "estamparia_financeiro_owner"
  ON public.estamparia_financeiro
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "estamparia_fornecedores_tenant_isolation" ON public.estamparia_fornecedores;
DROP POLICY IF EXISTS "estamparia_fornecedores_owner" ON public.estamparia_fornecedores;
CREATE POLICY "estamparia_fornecedores_owner"
  ON public.estamparia_fornecedores
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
