#!/usr/bin/env bash
# ==============================================================================
# Ordo Realitas VTT — Inicializador Rápido (Linux / macOS)
# Uso:
#   ./run.sh              -> Inicia o servidor local/LAN na porta 8080
#   ./run.sh --tunnel     -> Inicia o servidor + Cloudflare Quick Tunnel gratuito
#   PORT=3000 ./run.sh    -> Inicia em uma porta personalizada
# ==============================================================================
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

export PORT="${PORT:-8080}"
USE_TUNNEL=0

for arg in "$@"; do
  case "$arg" in
    --tunnel|-t)
      USE_TUNNEL=1
      ;;
  esac
done

# Localiza o binário do Bun (PATH global ou ~/.bun/bin/bun)
if command -v bun >/dev/null 2>&1; then
  BUN_BIN="$(command -v bun)"
elif [ -x "$HOME/.bun/bin/bun" ]; then
  BUN_BIN="$HOME/.bun/bin/bun"
else
  echo "❌ O runtime 'Bun' não foi encontrado neste computador."
  echo "👉 Instale em 10 segundos rodando:"
  echo "   curl -fsSL https://bun.sh/install | bash"
  exit 1
fi

TUNNEL_PID=""
cleanup() {
  if [ -n "$TUNNEL_PID" ] && kill -0 "$TUNNEL_PID" 2>/dev/null; then
    kill "$TUNNEL_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "============================================================"
echo "🛡️  ORDO REALITAS // TERMINAL C.R.I.S. & VIRTUAL TABLETOP"
echo "============================================================"
echo "🌐 Acesso Local (Mestre): http://localhost:${PORT}/lobby.html"

if [ "$USE_TUNNEL" -eq 1 ]; then
  if command -v cloudflared >/dev/null 2>&1; then
    echo "🛰️  Ativando Cloudflare Quick Tunnel em segundo plano..."
    "$BUN_BIN" scripts/tunnel.js &
    TUNNEL_PID=$!
  else
    echo "⚠️  Flag --tunnel usada, mas 'cloudflared' não está instalado."
    echo "   Instale o cloudflared ou use Tailscale/Radmin VPN para jogar online."
  fi
fi

exec "$BUN_BIN" server.js
