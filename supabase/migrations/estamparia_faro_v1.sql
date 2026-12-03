-- ============================================================================
-- CT4 Estamparia V1.0 — Schema Multi-Tenant + RLS + Seed (Estamparia Faro)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tenants
CREATE TABLE IF NOT EXISTS public.estamparia_tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  nome_empresa text NOT NULL,
  whatsapp text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Pedidos (OS + Grade + Brindes + Margem)
CREATE TABLE IF NOT EXISTS public.estamparia_pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.estamparia_tenants(id) ON DELETE CASCADE,
  numero_os serial NOT NULL,
  cliente_nome text NOT NULL,
  cliente_whatsapp text,
  status text NOT NULL DEFAULT 'orcamento'
    CHECK (status IN ('orcamento', 'producao', 'pronto', 'entregue')),
  data_entrega date,
  grade jsonb NOT NULL DEFAULT '{"P":0,"M":0,"G":0,"GG":0,"G1":0}'::jsonb,
  brindes jsonb NOT NULL DEFAULT '[]'::jsonb,
  custo_malha_kg numeric(10,2) NOT NULL DEFAULT 43.09,
  rendimento_kg numeric(6,2) NOT NULL DEFAULT 4.50,
  custo_producao_total numeric(10,2) NOT NULL DEFAULT 0,
  valor_venda_total numeric(10,2) NOT NULL DEFAULT 0,
  valor_pago numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_estamparia_pedidos_tenant_status
  ON public.estamparia_pedidos (tenant_id, status, created_at DESC);

-- 3. Financeiro (Entradas e Gastos)
CREATE TABLE IF NOT EXISTS public.estamparia_financeiro (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.estamparia_tenants(id) ON DELETE CASCADE,
  pedido_id uuid REFERENCES public.estamparia_pedidos(id) ON DELETE SET NULL,
  tipo text NOT NULL CHECK (tipo IN ('entrada', 'saida')),
  categoria text NOT NULL CHECK (categoria IN (
    'Venda Pedido',
    'Malha / Tecido',
    'Canecas / Brindes',
    'Tinta / DTF / Insumos',
    'Costura / Terceiros',
    'Conta Fixa / Outros'
  )),
  descricao text NOT NULL,
  valor numeric(10,2) NOT NULL CHECK (valor >= 0),
  data_lancamento date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_estamparia_financeiro_tenant_data
  ON public.estamparia_financeiro (tenant_id, data_lancamento DESC);

-- 4. Fornecedores & Precos de Referencia
CREATE TABLE IF NOT EXISTS public.estamparia_fornecedores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.estamparia_tenants(id) ON DELETE CASCADE,
  nome text NOT NULL,
  categoria text NOT NULL CHECK (categoria IN (
    'Malha Rolo',
    'Camiseta Lisa',
    'Brindes',
    'DTF / Insumos'
  )),
  contato_whatsapp text,
  preco_ref numeric(10,2) NOT NULL DEFAULT 0,
  unidade text NOT NULL DEFAULT 'kg' CHECK (unidade IN ('kg', 'un', 'm')),
  nota_qualidade int NOT NULL DEFAULT 5 CHECK (nota_qualidade BETWEEN 1 AND 5),
  observacao_curta text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_estamparia_fornecedores_tenant
  ON public.estamparia_fornecedores (tenant_id, categoria);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) MULTI-TENANT
-- ============================================================================

ALTER TABLE public.estamparia_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estamparia_pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estamparia_financeiro ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estamparia_fornecedores ENABLE ROW LEVEL SECURITY;

-- Helper: extrai tenant_slug opcional do header HTTP x-tenant-slug
CREATE OR REPLACE FUNCTION public.estamparia_header_slug()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT nullif(
    trim(coalesce(current_setting('request.headers', true)::jsonb ->> 'x-tenant-slug', '')),
    ''
  );
$$;

-- Tenants: leitura publica por slug (ou todos se header nao enviado)
DROP POLICY IF EXISTS "estamparia_tenants_select" ON public.estamparia_tenants;
CREATE POLICY "estamparia_tenants_select"
  ON public.estamparia_tenants
  FOR SELECT
  TO anon, authenticated
  USING (
    public.estamparia_header_slug() IS NULL
    OR slug = public.estamparia_header_slug()
  );

-- Pedidos: isolamento por tenant_id (e header x-tenant-slug quando presente)
DROP POLICY IF EXISTS "estamparia_pedidos_tenant_isolation" ON public.estamparia_pedidos;
CREATE POLICY "estamparia_pedidos_tenant_isolation"
  ON public.estamparia_pedidos
  FOR ALL
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.estamparia_tenants t
      WHERE t.id = tenant_id
        AND (public.estamparia_header_slug() IS NULL OR t.slug = public.estamparia_header_slug())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.estamparia_tenants t
      WHERE t.id = tenant_id
        AND (public.estamparia_header_slug() IS NULL OR t.slug = public.estamparia_header_slug())
    )
  );

-- Financeiro: isolamento por tenant_id
DROP POLICY IF EXISTS "estamparia_financeiro_tenant_isolation" ON public.estamparia_financeiro;
CREATE POLICY "estamparia_financeiro_tenant_isolation"
  ON public.estamparia_financeiro
  FOR ALL
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.estamparia_tenants t
      WHERE t.id = tenant_id
        AND (public.estamparia_header_slug() IS NULL OR t.slug = public.estamparia_header_slug())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.estamparia_tenants t
      WHERE t.id = tenant_id
        AND (public.estamparia_header_slug() IS NULL OR t.slug = public.estamparia_header_slug())
    )
  );

-- Fornecedores: isolamento por tenant_id
DROP POLICY IF EXISTS "estamparia_fornecedores_tenant_isolation" ON public.estamparia_fornecedores;
CREATE POLICY "estamparia_fornecedores_tenant_isolation"
  ON public.estamparia_fornecedores
  FOR ALL
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.estamparia_tenants t
      WHERE t.id = tenant_id
        AND (public.estamparia_header_slug() IS NULL OR t.slug = public.estamparia_header_slug())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.estamparia_tenants t
      WHERE t.id = tenant_id
        AND (public.estamparia_header_slug() IS NULL OR t.slug = public.estamparia_header_slug())
    )
  );

-- ============================================================================
-- SEED INICIAL: TENANT PILOTO "ESTAMPARIA FARO" (slug: faro)
-- ============================================================================

DO $$
DECLARE
  v_tenant_id uuid;
  v_pedido_1_id uuid;
  v_pedido_2_id uuid;
BEGIN
  INSERT INTO public.estamparia_tenants (slug, nome_empresa, whatsapp)
  VALUES ('faro', 'Estamparia Faro', '5512999990000')
  ON CONFLICT (slug) DO UPDATE
    SET nome_empresa = EXCLUDED.nome_empresa
  RETURNING id INTO v_tenant_id;

  -- Seed apenas se ainda nao houver pedidos para este tenant
  IF NOT EXISTS (SELECT 1 FROM public.estamparia_pedidos WHERE tenant_id = v_tenant_id) THEN
    INSERT INTO public.estamparia_pedidos (
      tenant_id, cliente_nome, cliente_whatsapp, status, data_entrega,
      grade, brindes, custo_malha_kg, rendimento_kg,
      custo_producao_total, valor_venda_total, valor_pago
    ) VALUES (
      v_tenant_id,
      'Atlética Engenharia Vale',
      '5512988112233',
      'producao',
      CURRENT_DATE + 5,
      '{"P":4,"M":8,"G":8,"GG":3,"G1":2}'::jsonb,
      '[{"nome":"Caneca Porcelana 325ml","qtd":10,"preco_unit":28.00,"custo_unit":8.20}]'::jsonb,
      43.09,
      4.50,
      542.85,
      900.00,
      450.00
    ) RETURNING id INTO v_pedido_1_id;

    INSERT INTO public.estamparia_pedidos (
      tenant_id, cliente_nome, cliente_whatsapp, status, data_entrega,
      grade, brindes, custo_malha_kg, rendimento_kg,
      custo_producao_total, valor_venda_total, valor_pago
    ) VALUES (
      v_tenant_id,
      'CrossFit Taubaté',
      '5512977445566',
      'pronto',
      CURRENT_DATE + 1,
      '{"P":2,"M":6,"G":6,"GG":4,"G1":0}'::jsonb,
      '[]'::jsonb,
      43.09,
      4.50,
      310.40,
      630.00,
      315.00
    ) RETURNING id INTO v_pedido_2_id;
  END IF;

  -- Seed financeiro (3 lancamentos iniciais)
  IF NOT EXISTS (SELECT 1 FROM public.estamparia_financeiro WHERE tenant_id = v_tenant_id) THEN
    INSERT INTO public.estamparia_financeiro (
      tenant_id, pedido_id, tipo, categoria, descricao, valor, data_lancamento
    ) VALUES
      (v_tenant_id, NULL, 'saida', 'Malha / Tecido', 'Rolo 15kg PV Brás', 646.35, CURRENT_DATE - 3),
      (v_tenant_id, NULL, 'saida', 'Canecas / Brindes', 'Caixa 36 Canecas Resinadas', 295.20, CURRENT_DATE - 2),
      (v_tenant_id, v_pedido_1_id, 'entrada', 'Venda Pedido', 'Sinal 50% Atlética Engenharia Vale', 450.00, CURRENT_DATE - 1);
  END IF;

  -- Seed fornecedores (2 referencias)
  IF NOT EXISTS (SELECT 1 FROM public.estamparia_fornecedores WHERE tenant_id = v_tenant_id) THEN
    INSERT INTO public.estamparia_fornecedores (
      tenant_id, nome, categoria, contato_whatsapp, preco_ref, unidade, nota_qualidade, observacao_curta
    ) VALUES
      (v_tenant_id, 'Malharia Brás Sul', 'Malha Rolo', '5511988881111', 43.09, 'kg', 5, 'PV 67/33 anti-pilling, rolo 15kg'),
      (v_tenant_id, 'ImportaBrindes SP', 'Brindes', '5511977772222', 8.20, 'un', 4, 'Caixa fechada 36 canecas AAA');
  END IF;
END $$;
