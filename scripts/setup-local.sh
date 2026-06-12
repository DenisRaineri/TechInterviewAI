#!/usr/bin/env bash
# =============================================================
# setup-local.sh — Configura o ambiente de desenvolvimento local
# Requisitos: Docker, Node.js 20+, npm
# =============================================================
set -euo pipefail

BOLD='\033[1m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()  { echo -e "${GREEN}▶${NC} $*"; }
warn() { echo -e "${YELLOW}⚠${NC}  $*"; }
die()  { echo -e "${RED}✗${NC}  $*" >&2; exit 1; }

echo -e "\n${BOLD}InterviewPilot — Local Dev Setup${NC}\n"

# ── 1. Verificar dependências ─────────────────────────────────────────────────
command -v docker >/dev/null 2>&1 || die "Docker não encontrado. Instale em https://docs.docker.com/get-docker/"
command -v node   >/dev/null 2>&1 || die "Node.js não encontrado."
command -v npm    >/dev/null 2>&1 || die "npm não encontrado."

NODE_MAJOR=$(node -e "process.stdout.write(process.version.slice(1).split('.')[0])")
if [ "$NODE_MAJOR" -lt 20 ]; then
  warn "Node.js $NODE_MAJOR detectado. Recomendado: Node.js 20+."
fi

# ── 2. Instalar dependências npm ──────────────────────────────────────────────
log "Instalando dependências npm..."
npm install --silent

# ── 3. Configurar .env.local ──────────────────────────────────────────────────
if [ ! -f .env.local ]; then
  log "Criando .env.local a partir de .env.local.dev..."
  cp .env.local.dev .env.local
else
  warn ".env.local já existe. Pulando cópia (edite manualmente se necessário)."
fi

# ── 4. Iniciar DynamoDB Local ─────────────────────────────────────────────────
log "Iniciando DynamoDB Local via Docker Compose..."
docker compose up -d dynamodb-local

# Aguarda DynamoDB Local ficar disponível (até 30s)
log "Aguardando DynamoDB Local..."
MAX_TRIES=30
TRIES=0
until curl -s http://localhost:8000/ >/dev/null 2>&1; do
  TRIES=$((TRIES + 1))
  if [ "$TRIES" -ge "$MAX_TRIES" ]; then
    die "DynamoDB Local não respondeu após ${MAX_TRIES}s. Verifique 'docker compose logs dynamodb-local'."
  fi
  sleep 1
done
log "DynamoDB Local disponível em http://localhost:8000"

# ── 5. Criar tabela e seed ────────────────────────────────────────────────────
log "Criando tabela e inserindo dados de seed..."
npm run seed

# ── 6. Conclusão ──────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}${GREEN}✅ Setup concluído!${NC}"
echo ""
echo "  Próximos passos:"
echo "    npm run dev              → Inicia o servidor de desenvolvimento"
echo "    http://localhost:3000    → Abre no navegador"
echo ""
echo "  Credenciais de teste:"
echo "    Email: dev@interviewpilot.local"
echo "    Senha: qualquer (mock auth ativo)"
echo ""
echo "  Outros comandos:"
echo "    npm run seed -- --reset  → Recria tabela e reseed"
echo "    npm run db:admin         → DynamoDB Admin UI (localhost:8001)"
echo "    docker compose down      → Para o DynamoDB Local"
echo ""
