# Instruções do Projeto (Control 4 Sistemas — ct4)

## Diretrizes Obrigatórias
- **Analytics:** Preservar obrigatoriamente GA4 (`G-FXN3Y3MRDR`) e Microsoft Clarity (`zh9ji51ore`) nas páginas HTML.
- **Protocolo de Entrada de Produto (Cascata Obrigatória):** Sempre que um novo produto ou oferta for criado/alterado, atualizar obrigatoriamente em cascata antes do commit: (1) catálogo (`apps-catalog.js`, `products-registry.js`, `api/_products.js` ou `funnel-config.js`), (2) mapeamento da oferta/preço Hotmart (`api/webhook-ativacao.js`), (3) rewrites no `vercel.json`, (4) `sitemap.xml`, (5) `llms.txt` e `llms-full.txt` (`node scripts/generate_llms_txt.mjs`), (6) ping IndexNow e (7) `ECOSYSTEM_STATE.md` via `sync_state.py` — nunca exigir comandos manuais do usuário.
