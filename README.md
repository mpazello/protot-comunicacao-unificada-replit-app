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
   PORT=5000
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
| `pnpm run codegen:check` | Verifica se os arquivos gerados estão em sincronia com o spec (falha se houver diff — rode após editar `openapi.yaml`) |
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
  api-server/             # Servidor Express 5 (API REST)
  comunicacao-unificada/  # Frontend web (React + Vite + Tailwind)
  mockup-sandbox/         # Sandbox de componentes (design/protótipos)
lib/
  api-spec/               # Spec OpenAPI (openapi.yaml) + config do Orval
  api-zod/                # Schemas Zod gerados a partir do spec (não editar manualmente)
  api-client-react/       # Hooks React Query gerados a partir do spec (não editar manualmente)
  db/                     # Schema Drizzle + configuração de migrações
scripts/
  sync-to-github.sh       # Script de sincronização com GitHub
```

---

## Telas do frontend

| Rota | Descrição |
|---|---|
| `/login` | Entrada de autenticação |
| `/` | Dashboard — resumo de demandas, eventos e certidões |
| `/demandas` | Listagem de demandas em aberto |
| `/demandas/:id` | Detalhe de uma demanda |
| `/informativos` | Listagem de informativos institucionais |
| `/informativos/:id` | Detalhe de um informativo |
| `/calendario` | Calendário de eventos |
| `/certidao` | Emissão de Certidão Liberatória |
| `/favoritos` | Itens marcados como favoritos pelo usuário |

---

## Schema do banco de dados

Tabelas gerenciadas pelo Drizzle ORM (`lib/db/src/schema/`):

| Tabela | Conteúdo |
|---|---|
| `users` | Perfis de usuário e dados de autenticação |
| `demandas` | Demandas jurídicas/administrativas |
| `informativos` | Comunicados oficiais |
| `calendar_events` | Eventos institucionais agendados |
| `pendencias` | Tarefas pendentes do usuário |
| `certidao_status` | Histórico de emissão de certidões |
| `read_logs` | Registro de leituras por usuário |
| `favorite_logs` | Registro de favoritos por usuário |

---

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | ✅ | Connection string PostgreSQL |
| `PORT` | ✅ | Porta do servidor (ex: `5000`) — obrigatória, o servidor não sobe sem ela |
| `INTERNAL_API_URL` | Opcional | URL da integração on-prem (Integra). Se ausente, usa Xano. |
| `ENTITY_CPF` | Opcional | CPF da entidade para a integração on-prem |
| `SESSION_SECRET` | Futuro | Reservada para autenticação real — não consumida pelo código atual |
| `LOG_LEVEL` | Opcional | Nível de log do Pino (padrão: `info`) |

---

## Decisões de arquitetura

- **API contract-first:** o arquivo `lib/api-spec/openapi.yaml` é a fonte da verdade. Schemas Zod (`lib/api-zod`) e hooks React Query (`lib/api-client-react`) são gerados automaticamente via Orval — nunca edite esses arquivos à mão; rode `pnpm --filter @workspace/api-spec run codegen` após alterar o spec.
- **Integração híbrida:** o backend alterna entre a integração cloud (Xano) e a integração on-prem (Integra/TCE-PR) com base na presença da variável `INTERNAL_API_URL`. Isso permite operar em ambientes isolados sem alterar o código.
- **Autenticação simplificada (mock):** a implementação atual de `auth.ts` retorna o primeiro usuário do banco sem validação real. Deve ser substituída por autenticação real antes de ir para produção.
- **UI compartilhada via Radix + shadcn/ui:** componentes base ficam em `src/components/ui` dentro do frontend. Componentes de badge e status são compartilhados entre telas — centralize antes de duplicar.
- **Roteamento com wouter:** escolha deliberada de leveza em vez do React Router. URLs são path-based; sem hash routing.
