# Video Generation — Local, Free, Uncensored

MKAI Companion generates **real videos locally** with no cloud and no content policy.

> **TL;DR:** Run ComfyUI → ask her in chat for a video → she generates SD1.5 frames
> and renders them into a real mp4 with ffmpeg. Download it straight from the chat.

---

## How it works

The chat route `/api/video-gen`:

1. **Generates 3–4 distinct frames** with ComfyUI (SD1.5, Realistic Vision) using your
   companion's stable seed + a subtle per-frame variation for motion.
2. **Renders them into a real mp4** with ffmpeg (Ken Burns pan/zoom, 14 fps, H.264).
3. Returns a **playable, downloadable video bubble** in chat.

If ComfyUI isn't running, it falls back to stylized color frames so the flow always
returns a playable mp4.

## Prerequisites

- ComfyUI running on `http://127.0.0.1:8188` with a realistic SD1.5 checkpoint + VAE
- ffmpeg (the app auto-detects a static binary, or `FFMPEG_PATH` in `.env.local`)

## Consistency (keep her the same girl)

- **Stable seeds per companion** — every frame and every image keeps her face consistent.
- **Character reference** — seed the prompt with her hair/eyes/outfit from her persona.

## Privacy

Everything runs **on your machine** — no cloud, no tracking, no content policy.
