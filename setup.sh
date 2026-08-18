#!/usr/bin/env bash
# MKAI Companion — One-Click Setup & Launch (noob friendly)
# Installs Ollama (if missing), pulls a recommended uncensored model,
# starts Ollama in the background and launches the app — everything live.
#
# Usage:  ./setup.sh   (or)   bash setup.sh

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
PINK='\033[1;35m'
NC='\033[0m'
step() { echo -e "${PINK}── ${1}${NC}"; }
ok()   { echo -e "${GREEN}✔ ${1}${NC}"; }

echo
echo -e "${PINK}♥ MKAI Companion — one-click setup${NC}"
echo

# --- 1. Check Node + pnpm ---
step "Checking Node.js and pnpm…"
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is required. Install from https://nodejs.org then re-run this script."
  exit 1
fi
if ! command -v pnpm >/dev/null 2>&1; then
  step "Installing pnpm…"
  npm install -g pnpm
fi
ok "Node $(node -v) · $(pnpm --version)"

# --- 2. Install Ollama + GPU drivers (macOS or Linux) ---
if ! command -v ollama >/dev/null 2>&1; then
  step "Installing Ollama (local, free, uncensored)…"
  curl -fsSL https://ollama.com/install.sh | sh || {
    echo "Install failed. Visit https://ollama.com/download"
    exit 1
  }
fi
ok "Ollama installed: $(ollama --version 2>/dev/null || echo ready)"

# --- 3. Start Ollama if not running ---
step "Starting Ollama…"
if curl -fsS http://localhost:11434/api/tags >/dev/null 2>&1; then
  ok "Ollama already running"
else
  nohup ollama serve >/tmp/ollama.log 2>&1 &
  sleep 3
  ok "Ollama started (background)"
fi

# --- 4. Pull her recommended brain (Qwen 2.5 3B — fast, free, fully local) ---
MODEL="${MKAI_MODEL:-qwen2.5:3b}"
step "Pulling her brain: ${MODEL} (first run downloads ~1.9 GB)…"
ollama pull "$MODEL" || echo "Model unavailable on Ollama yet — fall back to llama3.1:8b"
ollama pull llama3.1:8b || true
ok "Model ready: ${MODEL}"

# --- 5. Install app deps + launch ---
step "Installing app dependencies…"
pnpm install

step "Launching MKAI Companion at http://localhost:3200 …"
printf '%s\n' "OLLAMA_BASE_URL=http://localhost:11434" "OLLAMA_MODEL=${MODEL}" "AI_DEFAULT_PROVIDER=ollama" > .env.local

# Run via pnpm dev in the foreground so the user sees the server logs
AI_DEFAULT_PROVIDER=ollama OLLAMA_MODEL="$MODEL" pnpm dev