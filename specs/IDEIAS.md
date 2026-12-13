# Ideias / Backlog — Control 4 Sistemas (ct4)

> Registro de ideias do ecossistema para não perder pautas aprovadas ainda não implementadas.
> Local adotado por falta de lugar óbvio de backlog no repositório ct4 (conforme instrução
> `instrucao-remover-specs-antigas-ct4`, aprovada pelo Shev em 2026-12-13).

---

## Backup Gerenciado White-Label (Nextcloud)

**Status:** ideia registrada, aguardando aprovação de provisionamento

**Descrição:** nuvem corporativa e backup automático com marca Control 4 Sistemas, para PMEs
e clientes ativos (upsell pós-entrega). Modelo: venda antes da infraestrutura — custo fixo
R$ 0 até o 1º contrato.

**Planos:**
- Starter: 100 GB — R$ 49/mês
- Business: 500 GB — R$ 149/mês
- Enterprise: 1 TB — R$ 249/mês
- Excedente: R$ 0,35/GB

**Alvos naturais:** Fábio (Estamparia Faro) e Vera (Ateliê Fio & Alma).

**Menor teste (MVP):** card no catálogo vanilla com os 3 preços + CTA WhatsApp
pré-preenchido e abordagem direta ao Fábio.

**Provisionamento:** só provisionar Nextcloud gerenciado / VPS (subdomínio
`nuvem.control4sistemas.com.br`) após o primeiro pagamento.

**Origem:** especificações técnicas removidas em `ct4/specs/`:
- `missao_20261209_121658.md` — backup implementação completa
- `missao_20261209_122125.md` — backup catálogo/landing
