#!/usr/bin/env bash
# =============================================================================
# TCE-PR Comunicação Unificada — script de instalação na VM
#
# Uso:
#   bash deploy/install.sh          # primeira instalação
#   bash deploy/install.sh update   # rebuild + restart sem apagar o banco
# =============================================================================
set -euo pipefail

COMPOSE="docker compose -f deploy/docker-compose.yml"
ENV_FILE="deploy/.env"
UPDATE=${1:-}

# ── cores ────────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

info()    { echo -e "${CYAN}▶ $*${NC}"; }
ok()      { echo -e "${GREEN}✔ $*${NC}"; }
warn()    { echo -e "${YELLOW}⚠ $*${NC}"; }
die()     { echo -e "${RED}✖ $*${NC}" >&2; exit 1; }
section() { echo -e "\n${BOLD}── $* ──${NC}"; }

# ── verificações de ambiente ─────────────────────────────────────────────────
section "Verificando dependências"

if ! command -v docker &>/dev/null; then
  info "Docker não encontrado. Instalando..."
  curl -fsSL https://get.docker.com | sh
  sudo usermod -aG docker "$USER"
  warn "Docker instalado. Pode ser necessário fazer logout/login para usar sem sudo."
fi

ok "Docker $(docker --version | grep -oP '\d+\.\d+\.\d+')"

# docker compose v2 (plugin)
if ! docker compose version &>/dev/null; then
  die "Docker Compose v2 não encontrado. Atualize o Docker: https://docs.docker.com/compose/install/"
fi

ok "Docker Compose $(docker compose version --short)"

# ── arquivo de configuração ──────────────────────────────────────────────────
section "Configuração"

if [[ ! -f "$ENV_FILE" ]]; then
  cp deploy/.env.example "$ENV_FILE"
  warn "Arquivo $ENV_FILE criado a partir do exemplo."
  warn "EDITE $ENV_FILE antes de continuar e execute este script novamente."
  echo ""
  echo -e "  ${BOLD}nano $ENV_FILE${NC}"
  echo ""
  exit 0
fi

# Verificar se os valores do .env.example ainda estão no .env (não foram preenchidos)
if grep -q "troque_esta_senha_segura\|troque_por_string_aleatoria_longa" "$ENV_FILE"; then
  die "O arquivo $ENV_FILE ainda contém valores de exemplo. Preencha-o antes de continuar."
fi

ok "Arquivo $ENV_FILE encontrado e configurado"

# ── build ────────────────────────────────────────────────────────────────────
section "Build das imagens"

info "Construindo imagens Docker..."
$COMPOSE build --parallel

ok "Imagens construídas"

# ── migração do banco ────────────────────────────────────────────────────────
section "Banco de dados"

info "Iniciando container do banco de dados..."
$COMPOSE up -d db

info "Aguardando PostgreSQL ficar pronto..."
until $COMPOSE exec -T db pg_isready -U tcepr -d comunicacao_unificada &>/dev/null; do
  printf '.'
  sleep 2
done
echo ""

info "Aplicando schema (drizzle-kit push)..."
$COMPOSE run --rm --profile migrate migrate
ok "Schema aplicado"

# ── inicialização ────────────────────────────────────────────────────────────
section "Iniciando serviços"

if [[ "$UPDATE" == "update" ]]; then
  info "Reiniciando serviços (modo update)..."
  $COMPOSE up -d --force-recreate api web
else
  info "Subindo todos os serviços..."
  $COMPOSE up -d
fi

# ── verificação de saúde ─────────────────────────────────────────────────────
section "Verificando saúde dos serviços"

info "Aguardando serviços ficarem saudáveis..."
sleep 5

for service in api web; do
  status=$($COMPOSE ps --format json "$service" 2>/dev/null \
    | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('Health','unknown'))" 2>/dev/null \
    || echo "unknown")
  if [[ "$status" == "healthy" ]]; then
    ok "$service → saudável"
  else
    warn "$service → $status (verifique com: $COMPOSE logs $service)"
  fi
done

# ── resumo ───────────────────────────────────────────────────────────────────
section "Pronto"

HTTP_PORT=$(grep "^HTTP_PORT=" "$ENV_FILE" | cut -d= -f2 || echo "80")
VM_IP=$(hostname -I | awk '{print $1}')

echo ""
echo -e "  ${GREEN}${BOLD}Aplicação disponível em:${NC}"
echo -e "  ${BOLD}http://${VM_IP}:${HTTP_PORT}${NC}"
echo ""
echo -e "  Comandos úteis:"
echo -e "  ${CYAN}$COMPOSE logs -f api${NC}        — logs do servidor"
echo -e "  ${CYAN}$COMPOSE ps${NC}                  — status dos containers"
echo -e "  ${CYAN}bash deploy/install.sh update${NC} — atualizar após novo código"
echo -e "  ${CYAN}$COMPOSE down${NC}                — parar tudo"
echo ""
