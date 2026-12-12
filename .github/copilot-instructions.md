# Instruções do Projeto (Control 4 Sistemas — ct4)

## Diretrizes Obrigatórias
- **Analytics:** Preservar obrigatoriamente GA4 (`G-FXN3Y3MRDR`) e Microsoft Clarity (`zh9ji51ore`) nas páginas HTML.
- **Protocolo de Entrada de Produto (Cascata Obrigatória):** Sempre que um novo produto ou oferta for criado/alterado, atualizar obrigatoriamente em cascata antes do commit: (1) catálogo (`apps-catalog.js`, `products-registry.js`, `api/_products.js` ou `funnel-config.js`), (2) mapeamento da oferta/preço Hotmart (`api/webhook-ativacao.js`), (3) rewrites no `vercel.json`, (4) `sitemap.xml`, (5) `llms.txt` e `llms-full.txt` (`node scripts/generate_llms_txt.mjs`), (6) ping IndexNow e (7) `ECOSYSTEM_STATE.md` via `sync_state.py` — nunca exigir comandos manuais do usuário.

## Supabase CLI v3 — Regras para Agentes
- **Alvo & Modo:** Toda inspeção remota exige `--remote --read-only` explícito e cláusula `LIMIT <= 50`. Proibido rodar `supabase start` ou stack local em Windows 8 GB RAM.
- **Proteção de PII (Tabelas de Clientes):** Nas tabelas `estamparia_*`, `ct4_app_records` e `ct4_pending_stores`, é **estritamente proibido** executar `SELECT` em registros individuais ou colunas de dados pessoais (nome, telefone, e-mail, pedidos). Permitido apenas `COUNT(*)` agregado ou inspeção de catálogo/RLS (`information_schema`, `pg_policies`).
- **Bloqueio de Escrita Remota:** Comandos de escrita remota (`db push`, `migration up`, `INSERT`, `UPDATE`, `DELETE`, `DDL`) são proibidos sem aprovação explícita do Shev na conversa. Nunca utilizar `--yes` de forma autônoma.
- **Segurança de Credenciais:** Nunca exibir `SUPABASE_ACCESS_TOKEN` ou `SUPABASE_DB_URL` em logs, relatórios ou Context Packs.
