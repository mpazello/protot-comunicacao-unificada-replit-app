# Comunicação Unificada TCE-PR

Portal centralizado de comunicação do TCE-PR: demandas, informativos e certidões liberatórias em um único lugar.

Servidores e entidades jurisdicionadas ao Tribunal de Contas do Estado do Paraná (TCE-PR) podem acompanhar demandas em aberto, consultar informativos e emitir certidões liberatórias diretamente por este portal, sem precisar acessar múltiplos sistemas.

---

## Stack

- **Runtime:** Node.js 24, TypeScript 5.9
- **Monorepo:** pnpm workspaces
- **API:** Express 5
- **Banco de dados:** PostgreSQL + Drizzle ORM
- **Validação:** Zod (`zod/v4`), `drizzle-zod`
- **Codegen de API:** Orval (a partir do spec OpenAPI)
- **Build:** esbuild (bundle CJS)

---

## Pré-requisitos

- Node.js 24+
- pnpm 9+
- PostgreSQL (local ou remoto)

---

## Configuração

1. **Clone o repositório:**

   ```bash
   git clone <url-do-repositorio>
   cd comunicacao-unificada
   ```

2. **Instale as dependências:**

   ```bash
   pnpm install
   ```

3. **Configure as variáveis de ambiente:**

   Crie um arquivo `.env` na raiz com:

   ```env
   DATABASE_URL=postgres://usuario:senha@localhost:5432/nome_do_banco
   SESSION_SECRET=uma_chave_secreta_longa
   ```

4. **Aplique o schema no banco de dados:**

   ```bash
   pnpm --filter @workspace/db run push
   ```

5. **Inicie o servidor de desenvolvimento:**

   ```bash
   pnpm --filter @workspace/api-server run dev
   ```

   O servidor sobe na porta `5000`.

---

## Scripts úteis

| Comando | O que faz |
|---|---|
| `pnpm --filter @workspace/api-server run dev` | Inicia o servidor da API (porta 5000) |
| `pnpm run typecheck` | Verifica tipos em todos os pacotes |
| `pnpm run build` | Typecheck + build de todos os pacotes |
| `pnpm --filter @workspace/api-spec run codegen` | Regenera hooks e schemas Zod a partir do spec OpenAPI |
| `pnpm --filter @workspace/db run push` | Aplica mudanças de schema no banco (apenas dev) |

---

## Sincronização com GitHub

Após cada sprint de design ou merge de feature, envie o trabalho para o GitHub com:

```bash
./scripts/sync-to-github.sh "feat: descrição curta"
```

O script faz stage de todas as alterações, cria o commit (com mensagem padrão com timestamp se nenhuma for passada) e empurra para `origin/main`. Rode a partir da raiz do workspace. É idempotente — se não houver nada novo para commitar, vai direto para o push.

---

## Estrutura do monorepo

```
artifacts/
  api-server/          # Servidor Express (API REST)
  comunicacao-unificada/  # Frontend web (React + Vite)
  mockup-sandbox/      # Sandbox de componentes (design)
packages/
  db/                  # Schema Drizzle + migrações
  api-spec/            # Spec OpenAPI + codegen
scripts/
  sync-to-github.sh    # Script de sincronização com GitHub
```
