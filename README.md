![mkai-companion — project banner](assets/banner.svg)

# MKAI Companion 💖

**A free, open-source AI companion web app.** No subscriptions. No paywalls. No accounts. No tracking.

Five hand-crafted companions with **real AI portraits**, lifelike chat, long-term memory,
voice calls, and real local image & video generation — everything runs on your own machine.

> **Your data stays in your browser.** LocalStorage only. Export or delete anytime.

> **Live demo:** https://mkai-companion.vercel.app

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎭 **5 best-of-the-best companions** | Scarlett (Mistress · femdom), Svetlana (Mommy · soft domme), Yuki (Anime brat), Nyra (Catgirl · petplay), Hina (sweet-girl-hidden-freak) — backstories, voices, kink profiles & **real AI portraits** |
| 🧠 **Real long-term memory** | She remembers your name, favorites, and what you've told her. Add / edit / delete memories in the Memory tab — she references them in chat |
| 💬 **Lifelike chat** | iMessage-style bubbles, typing indicator, suggestion chips, regenerate/swipe replies, copy & delete any message |
| 📞 **Voice calls** | Phone button → full-screen call UI with live browser-TTS reading her replies aloud. Free, private, local |
| 📈 **Relationship levels** | Live heart meter in the chat header + level-up celebrations as you grow closer |
| 🎬 **Roleplay scenarios** | 12 built-in scenes (First Date, Midnight Call, Cabin Escape…) — start one with any companion |
| 🖼️ **Real local image generation** | ComfyUI + Realistic Vision V5.1 (MSE VAE) on your GPU. Stable per-companion seeds keep her face consistent. Download any image |
| 🎬 **Real local video generation** | SD1.5 frames → ffmpeg Ken Burns mp4. Download any video |
| 🔥 **Kink profiles** | Each companion has a consenting-adult kink profile injected into the system prompt when Mature mode is on |
| 🔞 **Mature content mode** | Optional 18+ toggle for uncensored, consenting-adult roleplay |
| 🧬 **Persona builder** | Create your own companion: identity, personality sliders, story + a **live visual picker** (hair style/color, outfit, aura) |
| 📝 **Shared notes** | Nomi-style memory space on every companion page — write her a note, she reads it before every reply |
| 👁️ **Vision** | Upload a photo or video — the local moondream model sees it and she responds |
| 🔊 **Voice messages** | Browser TTS reads her replies aloud. Free, instant |
| 🤖 **Uncensored model hub** | 28 community-tested local models (Heretic, Abliterated, PRISM, fine-tunes) with VRAM fit & quality bars |
| 🚫 **Un-censor prompt engine** | Community-tested jailbreak injection for unrestricted local chat |
| 🧩 **Bring your own model** | Mock (offline demo) → Ollama (free local) → DeepSeek / Qwen / GLM / Kimi / MiniMax / Yi (BYOK) |
| 🎨 **Themes** | Rose (default) or **Noir** — a clean black & white look. Toggle in Settings or the sidebar |
| ⚡ **Deploy ready** | `vercel.json` + GitHub Actions CI + Vercel auto-deploy on every push to `main` |

---

## 🚀 Quick start (works instantly — no keys needed)

```bash
pnpm install
pnpm dev
```

Open **http://localhost:3200**, pick a companion, and start chatting. The default
**mock provider** works fully offline — instant, free, uncensored.

> Local models (each ≤ 4 GB) unlock the real stack:
> `qwen2.5:3b` (chat brain) · `moondream` (sees photos & video) ·
> `deepseek-r1:1.5b` (reasoning) · SD1.5 via ComfyUI (real image generation).

> One-click setup (installs Ollama, pulls her brain, launches the app): `./setup.sh`

> Requires Node.js 18.17+ (20+ / 22 recommended). [Install pnpm](https://pnpm.io/installation) if needed: `npm i -g pnpm`

---

## 🧠 Choose your AI provider

Open **Settings → AI Provider**. Everything is free — you choose the brain:

| Provider | Cost | Setup | Uncensored? |
|---|---|---|---|
| **Mock** (default) | Free | None — instant | ✅ Fully (offline persona engine) |
| **Ollama** | Free | `ollama pull qwen2.5:3b` | ✅ Fully local |
| **DeepSeek / Qwen / GLM / Kimi / MiniMax / Yi** | Free tier / cheap | Add a key in `.env.local` | ⚠️ Provider policy applies |

---

## 🖼️ Real AI images (ComfyUI)

1. Install ComfyUI and put a realistic SD1.5 checkpoint + VAE in its `models/` folders
   (the app prefers **Realistic Vision V5.1** + `vae-ft-mse-840000`).
2. Start it (one command):
   ```bash
   ./scripts/start-comfyui.sh
   ```
3. Generate the five companion portraits once:
   ```bash
   python3 scripts/generate_portraits.py
   ```
4. Ask her in chat: *"send me a picture"* — she generates fresh images in her style.

Every portrait uses a **stable seed per companion**, so she keeps the same face.
Without ComfyUI, the app falls back to instant SVG portraits automatically.

---

## 🔞 Mature content

This app is intended **for adults 18+**. In **Settings**, enable **Mature content mode**
to unlock each companion's full consenting-adult kink profile and unfiltered roleplay.

> Mock + Ollama + local models are fully uncensored. Cloud BYOK providers apply their
> own content policies. For 100% unfiltered, use Mock, Ollama, or the local model hub.

---

## 🗂️ Project structure

```
mkai-companion/
├─ public/companions/              # Real AI portraits (scarlett.png, svetlana.png, …)
├─ scripts/
│  ├─ generate_portraits.py        # One-shot: generate the 5 portraits via ComfyUI
│  └─ start-comfyui.sh             # One-command ComfyUI launcher (real AI images)
├─ docs/                           # Local model budget + video generation guides
├─ src/
│  ├─ app/
│  │  ├─ (app)/                    # App shell (sidebar + ambient glass UI)
│  │  │  ├─ page.tsx               # Home
│  │  │  ├─ companions/            # Gallery + detail (kinks, notes, portrait)
│  │  │  ├─ chat/                  # Chat ([id] + new-session)
│  │  │  ├─ chats/                 # Conversation history
│  │  │  ├─ models/                # Uncensored local model hub
│  │  │  ├─ scenarios/             # Roleplay gallery
│  │  │  ├─ builder/               # Create your own persona
│  │  │  ├─ memory/                # Shared memories (add / edit / delete)
│  │  │  └─ settings/              # Provider / theme / maturity / image engine
│  │  └─ api/                      # chat · image · video-gen · video · vision ·
│  │                               # ollama-models · status
│  ├─ components/                  # ChatWindow, Avatar, CompanionCard, Sidebar,
│  │                               # ThemeToggle, ui kit
│  └─ lib/                         # types · personas · scenarios · local-models ·
│                                  # gateway · chinese-models · memory · storage ·
│                                  # comfy · media
├─ .github/workflows/ci.yml        # GitHub Actions CI (typecheck + build)
├─ setup.sh                        # One-click setup (Ollama + model + launch)
├─ vercel.json                     # Vercel config (Next.js, auto-deploy)
├─ next.config.ts · tsconfig.json  # Next.js + TypeScript config
├─ tailwind.config.ts · postcss.config.mjs · src/app/globals.css  # Styling
├─ pnpm-workspace.yaml · package.json · pnpm-lock.yaml            # pnpm + deps
├─ .env.example                    # Environment template (no secrets)
├─ LICENSE                         # MIT
└─ README.md
```

---

## 🔌 Add your own companion

Open **Create Persona**, fill in her identity, personality sliders, story and look —
then start chatting. Custom companions appear alongside the built-ins.

---

## 🔍 Feature research (competitor audit)

The best ideas from **Candy AI, Joi, Luvr, DreamGF, Nomi, GirlfriendGPT, Secrets, Darlink, LoveScape**
are implemented here — 100% free, local-first, open source:

| Competitor idea | Implemented in MKAI |
|---|---|
| Candy AI · on-demand selfies in chat | ✅ "send me a picture" → real SD1.5 image |
| Candy AI · Create Character | ✅ Persona builder with visual picker |
| Joi · learns your preferences | ✅ long-term memory extracted from chat + injected into prompts |
| Luvr · voice calls | ✅ Voice-call overlay with live TTS |
| Luvr · scenario system | ✅ 12 roleplay scenarios |
| DreamGF · mix & match appearance builder | ✅ visual picker (hair / color / outfit / aura) |
| DreamGF · photo-request detection | ✅ image-request intent detection in chat |
| Nomi · best-in-class memory | ✅ auto-extraction + Memory tab (add/edit/delete) |
| Nomi · Shared Notes | ✅ write her a note — she reads it before every reply |
| Nomi · relationship evolution | ✅ relationship meter + level-up moments |
| GirlfriendGPT · multiple characters | ✅ 5 companions + unlimited custom personas |
| DreamGF · daily streaks | 🔜 planned |
| Nomi · group chats | 🔜 planned |

**What we deliberately keep out:** sign-up, logins, paywalls, credit systems,
token meters, ads, tracking, or any cloud dependency.

---

## 🚀 Deploy to Vercel (auto-deploy on push)

This repo is wired for **continuous deployment** — every push to `main` goes live automatically.

| Setting | Value |
|---|---|
| **Live demo** | https://mkai-companion.vercel.app |
| **Production branch** | `main` |
| **Stack** | Next.js 15 · React 19 · Tailwind CSS · pnpm |
| **Build** | `next build` (see [`vercel.json`](vercel.json)) |
| **CI** | typecheck + build on every push/PR ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) |

**Deploy a fork in one click:** on Vercel, *Add New → Project → Import Git Repository → GitHub*,
select the repo, and click **Deploy**. Vercel auto-detects Next.js + pnpm — no setup needed.

> No API keys required: the default **mock** provider works with zero configuration.
> Local-only features (Ollama chat, ComfyUI image/video generation, vision, ffmpeg)
> need the local services running — use `./setup.sh` + `./scripts/start-comfyui.sh` locally.

---

## 💾 Privacy

- **No accounts.** No server-side storage of your chats.
- Everything persists in **your browser's localStorage**.
- **Export backup** (Settings → Export) downloads all data as JSON. **Import** restores chats, memories, and custom companions.
- Clear site data anytime to wipe everything.

---

## 🪪 License

MIT — free to use, fork, and build on. Open source forever.

---

**Made with 💖 by MKAI.**


## Preview

![mkai-companion live screenshot](assets/screenshots/mkai-companion.png)
