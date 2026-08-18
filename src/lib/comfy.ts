// MKAI Companion — ComfyUI txt2img bridge
// Minimal SD1.5 workflow via the /prompt + /history API. Falls back gracefully.

const comfyBase = () => process.env.COMFYUI_BASE_URL || "http://127.0.0.1:8188";

export function comfyOnline(): Promise<boolean> {
  return fetch(`${comfyBase()}/system_stats`, { signal: AbortSignal.timeout(2000) })
    .then((r) => r.ok)
    .catch(() => false);
}

async function pickCheckpoint(): Promise<string> {
  const res = await fetch(`${comfyBase()}/object_info/CheckpointLoaderSimple`, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) return "Realistic_Vision_V5.1_fp16-no-ema.safetensors";
  const data = (await res.json()) as {
    CheckpointLoaderSimple?: { input?: { required?: { ckpt_name?: { [0]: string[] } } } };
  };
  const names: string[] =
    data.CheckpointLoaderSimple?.input?.required?.ckpt_name?.[0] ?? [];
  const preferred =
    names.find((n) => /v1-5|sd1\.5|sd-1|realistic/i.test(n)) ??
    names.find((n) => /\.safetensors|\.ckpt/i.test(n));
  return preferred ?? "Realistic_Vision_V5.1_fp16-no-ema.safetensors";
}

async function pickVae(): Promise<string> {
  const res = await fetch(`${comfyBase()}/object_info/VAELoader`, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) return "vae-ft-mse-840000-ema-pruned.safetensors";
  const data = (await res.json()) as {
    VAELoader?: { input?: { required?: { vae_name?: { [0]: string[] } } } };
  };
  const names: string[] = data.VAELoader?.input?.required?.vae_name?.[0] ?? [];
  return names.find((n) => /vae-ft-mse|mse/i.test(n)) ?? names[0] ?? "vae-ft-mse-840000-ema-pruned.safetensors";
}

function buildWorkflow(opts: {
  ckpt: string;
  vae: string;
  prompt: string;
  negative: string;
  seed: number;
  width: number;
  height: number;
  steps: number;
}): Record<string, unknown> {
  return {
    "3": {
      class_type: "KSampler",
      inputs: {
        seed: opts.seed,
        steps: opts.steps,
        cfg: 7.0,
        sampler_name: "euler",
        scheduler: "normal",
        denoise: 1.0,
        model: ["4", 0],
        positive: ["6", 0],
        negative: ["7", 0],
        latent_image: ["5", 0],
      },
    },
    "4": { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: opts.ckpt } },
    "5": {
      class_type: "EmptyLatentImage",
      inputs: { width: opts.width, height: opts.height, batch_size: 1 },
    },
    "6": { class_type: "CLIPTextEncode", inputs: { text: opts.prompt, clip: ["4", 1] } },
    "7": { class_type: "CLIPTextEncode", inputs: { text: opts.negative, clip: ["4", 1] } },
    "8": { class_type: "VAEDecode", inputs: { samples: ["3", 0], vae: ["10", 0] } },
    "9": { class_type: "SaveImage", inputs: { filename_prefix: "mkai", images: ["8", 0] } },
    "10": { class_type: "VAELoader", inputs: { vae_name: opts.vae } },
  };
}

export interface ComfyResult {
  image: string; // data URL (png)
  engine: "comfyui";
  seed: number;
  ms: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Generate one image through a running ComfyUI. Throws if unreachable/failed. */
export async function generateWithComfy(opts: {
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  steps?: number;
  seed?: number;
  timeoutMs?: number;
}): Promise<ComfyResult> {
  const base = comfyBase();
  const startedAt = Date.now();
  const ckpt = await pickCheckpoint();
  const vae = await pickVae();
  const seed = opts.seed ?? Math.floor(Math.random() * 1_000_000_000);
  const workflow = buildWorkflow({
    ckpt,
    vae,
    prompt: opts.prompt,
    negative: opts.negativePrompt || "bad anatomy, extra fingers, deformed, lowres, worst quality, blurry, watermark",
    seed,
    width: opts.width ?? 512,
    height: opts.height ?? 512,
    steps: Math.min(32, Math.max(10, opts.steps ?? 20)),
  });

  const submit = await fetch(`${base}/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({ prompt: workflow, client_id: `mkai-${Date.now()}` }),
  });
  if (!submit.ok) {
    const text = await submit.text().catch(() => "");
    throw new Error(`ComfyUI submit failed: ${submit.status} ${text.slice(0, 200)}`);
  }
  const { prompt_id } = (await submit.json()) as { prompt_id: string };

  const timeout = opts.timeoutMs ?? 150_000;
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    await sleep(1500);
    try {
      const hres = await fetch(`${base}/history/${prompt_id}`, { signal: AbortSignal.timeout(10_000) });
      if (!hres.ok) continue;
      const hist = (await hres.json()) as Record<
        string,
        { outputs?: Record<string, { images?: { filename: string; subfolder: string; type: string }[] }> }
      >;
      const entry = hist[prompt_id];
      const images = entry?.outputs?.["9"]?.images ?? [];
      if (images.length > 0) {
        const img = images[0];
        const view = await fetch(
          `${base}/view?filename=${encodeURIComponent(img.filename)}&subfolder=${encodeURIComponent(img.subfolder)}&type=${img.type}`,
          { signal: AbortSignal.timeout(30_000) }
        );
        if (!view.ok) throw new Error(`ComfyUI view failed: ${view.status}`);
        const buf = Buffer.from(await view.arrayBuffer());
        return { image: `data:image/png;base64,${buf.toString("base64")}`, engine: "comfyui", seed, ms: Date.now() - startedAt };
      }
    } catch (e) {
      // transient poll error — keep waiting unless abort
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("abort")) throw e;
    }
  }
  throw new Error("ComfyUI generation timed out");
}
