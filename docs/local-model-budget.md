# MKAI Local AI — Model Budget (everything ≤ 4 GB each)

All local models run through **Ollama** on this machine (Apple Silicon, 16 GB RAM).
Every single download is capped well under your 4 GB limit:

| Model | Size | Job | Why |
|---|---|---|---|
| `qwen2.5:3b` | **1.9 GB** | Chat (the companion's brain) | Alibaba's Chinese open-weight Qwen 2.5, 3B — great personality + intelligence per GB |
| `moondream` | **0.8 GB** | Image & video understanding | 1.4B vision model — sees your uploaded photos & video frames locally |
| `deepseek-r1:1.5b` | **1.1 GB** | Reasoning helper | DeepSeek R1 distilled — Chinese reasoning model |
| SD1.5 fp16 checkpoint | **~2.0 GB** | Image generation | Stable Diffusion 1.5 via ComfyUI — real local image generation |

**Total local AI download: ~5.8 GB** across all models, each individually ≤ 2 GB.

## What this powers

- **Chat** — qwen2.5:3b answers in character, fully offline, uncensored.
- **Understand images** — upload any photo in chat; moondream describes it, she replies.
- **Understand videos** — upload a video; ffmpeg extracts frames, moondream reads them,
  qwen summarizes what's happening.
- **Generate images** — ask her for a picture → ComfyUI + SD1.5 draws a real image.
- **Generate videos** — ask her for a video → SD1.5 frames + ffmpeg pan/zoom → real mp4.

## Online (optional, keys only)

The app also auto-detects Chinese online providers from your environment:
Qwen (DashScope), Zhipu GLM-4-Flash (free tier), Kimi, MiniMax.
Set `AI_DEFAULT_PROVIDER` in `.env.local` (e.g. `glm` or `qwen`) to go online.
Keys are read from your shell env or `.env.local`.
