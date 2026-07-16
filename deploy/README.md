# Deploy — TCE-PR Comunicação Unificada

Guia de instalação da aplicação em uma máquina virtual Linux (Ubuntu/Debian).

## Pré-requisitos

| Requisito | Versão mínima |
|---|---|
| Linux (Ubuntu 22.04+ ou Debian 12+) | — |
| Docker Engine | 24+ |
| Docker Compose v2 (plugin) | 2.20+ |
| Acesso de rede ao servidor `10.17.204.85:4000` | — |

> O script `install.sh` instala o Docker automaticamente se não estiver presente.

---

## Estrutura do deploy

```
deploy/
├── Dockerfile          # Multi-stage build (deps → builder → api-server / frontend)
├── docker-compose.yml  # Orquestra: db + api + web (nginx) + migrate
├── nginx.conf          # Reverse proxy: /api/* → api-server, /* → React SPA
├── .env.example        # Template de variáveis de ambiente
├── install.sh          # Script de instalação automatizada
└── README.md           # Este arquivo
```

### Arquitetura

```
Usuário → nginx:80
           ├── /api/*  →  api-server:4001 (Node.js / Express)
           │                └──  → 10.17.204.85:4000  (API interna TCE-PR)
           │                └──  → PostgreSQL:5432
           └── /*      →  arquivos estáticos React (dist/)
```

---

## Primeira instalação

### 1. Copiar o código para a VM

```bash
# Opção A — via git (recomendado)
git clone <url-do-repositorio> comunicacao-unificada
cd comunicacao-unificada

# Opção B — copiar os arquivos manualmente (scp, rsync, etc.)
```

### 2. Executar o instalador

```bash
bash deploy/install.sh
```

Na primeira execução o script irá:
1. Instalar o Docker se necessário
2. Criar o arquivo `deploy/.env` a partir do template
3. Pausar e pedir que você preencha as configurações

### 3. Preencher as configurações

```bash
nano deploy/.env
```

| Variável | Descrição | Exemplo |
|---|---|---|
| `DB_PASSWORD` | Senha do PostgreSQL | `MinhaSenh@Segura123` |
| `DATABASE_URL` | String de conexão (ajuste a senha) | `postgres://tcepr:MinhaSenh@Segura123@db:5432/comunicacao_unificada` |
| `SESSION_SECRET` | Chave para assinar cookies de sessão | *(gere com `openssl rand -hex 64`)* |
| `INTERNAL_API_URL` | URL base da API interna | `http://10.17.204.85:4000` |
| `ENTITY_CPF` | CPF da entidade a ser consultada | `27170764768` |
| `BASE_PATH` | Prefixo de URL (geralmente `/`) | `/` |
| `HTTP_PORT` | Porta HTTP do nginx na VM | `80` |
| `LOG_LEVEL` | Nível de log da API | `info` |

> **SESSION_SECRET:** gere um valor seguro com:
> ```bash
> openssl rand -hex 64
> ```

### 4. Executar o instalador novamente

```bash
bash deploy/install.sh
```

O instalador irá:
1. Construir as imagens Docker
2. Iniciar o banco de dados
3. Aplicar o schema (drizzle-kit push)
4. Subir todos os serviços
5. Exibir o endereço de acesso

---

## Atualização (novo código)

Após fazer pull de uma nova versão:

```bash
git pull
bash deploy/install.sh update
```

O modo `update` reconstrói as imagens e reinicia `api` e `web` sem derrubar o banco.

---

## Comandos úteis

```bash
# Ver logs em tempo real
docker compose -f deploy/docker-compose.yml logs -f

# Ver logs de um serviço específico
docker compose -f deploy/docker-compose.yml logs -f api

# Status dos containers
docker compose -f deploy/docker-compose.yml ps

# Parar tudo
docker compose -f deploy/docker-compose.yml down

# Parar e apagar o banco (CUIDADO — perde dados)
docker compose -f deploy/docker-compose.yml down -v

# Aplicar schema manualmente (se necessário)
docker compose -f deploy/docker-compose.yml run --rm --profile migrate migrate

# Acessar o shell do container da API
docker compose -f deploy/docker-compose.yml exec api sh

# Acessar o banco de dados
docker compose -f deploy/docker-compose.yml exec db psql -U tcepr comunicacao_unificada
```

---

## Banco de dados externo (opcional)

Se você já possui um PostgreSQL na rede interna, não precisa do container `db`.

1. Edite `deploy/.env`:
   ```env
   DATABASE_URL=postgres://usuario:senha@192.168.1.10:5432/comunicacao_unificada
   ```

2. Edite `deploy/docker-compose.yml` e remova (ou comente) o serviço `db` e a dependência `depends_on: db` nos serviços `api` e `migrate`.

3. Crie o banco manualmente no seu servidor:
   ```sql
   CREATE DATABASE comunicacao_unificada;
   ```

4. Aplique o schema:
   ```bash
   docker compose -f deploy/docker-compose.yml run --rm --profile migrate migrate
   ```

---

## HTTPS / SSL (produção)

Para habilitar HTTPS com certificado SSL:

1. Instale o Certbot:
   ```bash
   sudo apt install certbot
   ```

2. Obtenha o certificado (ajuste o domínio):
   ```bash
   sudo certbot certonly --standalone -d comunicacao.seudomain.pr.gov.br
   ```

3. Adicione ao `deploy/nginx.conf` um bloco `server` na porta 443 com:
   ```nginx
   ssl_certificate     /etc/letsencrypt/live/seu-dominio/fullchain.pem;
   ssl_certificate_key /etc/letsencrypt/live/seu-dominio/privkey.pem;
   ```

4. Monte o diretório de certificados no container `web` via `docker-compose.yml`:
   ```yaml
   volumes:
     - /etc/letsencrypt:/etc/letsencrypt:ro
     - ./nginx.conf:/etc/nginx/conf.d/app.conf:ro
   ```

---

## Solução de problemas

### App não abre no navegador
```bash
docker compose -f deploy/docker-compose.yml ps          # ver se todos estão "Up"
docker compose -f deploy/docker-compose.yml logs web    # logs do nginx
docker compose -f deploy/docker-compose.yml logs api    # logs da API
```

### Erro de conexão com o banco
```bash
docker compose -f deploy/docker-compose.yml logs db
# Verifique se DATABASE_URL em .env bate com DB_PASSWORD
```

### API interna não responde
Verifique se a VM tem acesso de rede à API interna:
```bash
curl -X POST http://10.17.204.85:4000/consulta-integra-cpf/ \
  -H 'Content-Type: application/json' \
  -d '{"cpf":"27170764768"}'
```

### Rebuild completo (imagens limpas)
```bash
docker compose -f deploy/docker-compose.yml down
docker compose -f deploy/docker-compose.yml build --no-cache
bash deploy/install.sh
```
