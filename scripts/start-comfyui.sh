#!/usr/bin/env bash
# MKAI Companion — one-command ComfyUI launcher (real AI images)
# Usage: ./scripts/start-comfyui.sh
set -e

COMFY_DIR="${COMFY_DIR:-$HOME/mkai-tools/ComfyUI}"
PYTHON="${COMFY_DIR%/ComfyUI}/comfy-venv/bin/python"
PORT="${PORT:-8188}"

if [ ! -f "$COMFY_DIR/main.py" ]; then
  echo "✗ ComfyUI not found at $COMFY_DIR"
  echo "  Clone it first:  git clone https://github.com/comfyanonymous/ComfyUI $COMFY_DIR"
  exit 1
fi

if [ ! -x "$PYTHON" ]; then
  echo "✗ Python venv not found at $PYTHON"
  echo "  Create it:  python3 -m venv ${COMFY_DIR%/ComfyUI}/comfy-venv && $PYTHON -m pip install -r $COMFY_DIR/requirements.txt"
  exit 1
fi

# Already running?
if curl -fsS "http://127.0.0.1:$PORT/system_stats" >/dev/null 2>&1; then
  echo "✔ ComfyUI is already running on http://127.0.0.1:$PORT"
  exit 0
fi

echo "● Starting ComfyUI on http://127.0.0.1:$PORT …"
nohup "$PYTHON" "$COMFY_DIR/main.py" --port "$PORT" >/tmp/comfyui.log 2>&1 &
echo "  Log: /tmp/comfyui.log"
sleep 4
curl -fsS "http://127.0.0.1:$PORT/system_stats" >/dev/null 2>&1 && echo "✔ ComfyUI is online" || echo "  … still warming up (check /tmp/comfyui.log)"
