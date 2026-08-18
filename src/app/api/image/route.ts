import { NextResponse } from "next/server";
import { comfyOnline, generateWithComfy } from "@/lib/comfy";

/**
 * Local image generation bridge.
 * Engine priority: ComfyUI (real SD1.5 txt2img) → SD-WebUI (if --api) → null,
 * letting the client fall back to the instant SVG portrait generator.
 */

type Body = {
  prompt: string;
  negativePrompt?: string;
  engine?: "sdwebui" | "comfyui";
  steps?: number;
  width?: number;
  height?: number;
  seed?: number;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as Body;
    const engine = body.engine ?? (process.env.IMAGE_ENGINE as "sdwebui" | "comfyui" | undefined) ?? "comfyui";
    const width = Math.min(768, Math.max(384, body.width ?? 512));
    const height = Math.min(768, Math.max(384, body.height ?? 512));

    const prompt = [
      body.prompt,
      "masterpiece, best quality, high detail, beautiful face, soft lighting",
    ].join(", ");

    if (engine === "comfyui") {
      const online = await comfyOnline();
      if (!online) {
        return NextResponse.json({
          image: null,
          engine,
          error: "ComfyUI is not running. Start it with: ~/mkai-tools/start-comfy.sh",
        });
      }
      try {
        const result = await generateWithComfy({
          prompt,
          negativePrompt: body.negativePrompt,
          width,
          height,
          steps: body.steps ?? 20,
          seed: body.seed,
        });
        return NextResponse.json({ image: result.image, engine, seed: result.seed, ms: result.ms });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ image: null, engine, error: msg });
      }
    }

    const sdBase = process.env.SD_WEBUI_BASE_URL || "http://127.0.0.1:7860";
    const res = await fetch(`${sdBase}/sdapi/v1/txt2img`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(120_000),
      body: JSON.stringify({
        prompt,
        negative_prompt: body.negativePrompt || "bad anatomy, extra fingers, deformed, lowres, worst quality, blurry, watermark",
        steps: Math.min(40, Math.max(10, body.steps ?? 28)),
        width,
        height,
        sampler_name: "DPM++ 2M Karras",
        cfg_scale: 7,
        batch_size: 1,
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ image: null, engine, error: `SD-WebUI error ${res.status}` });
    }

    const data = await res.json();
    const b64 = data?.images?.[0];
    if (!b64) {
      return NextResponse.json({ image: null, engine });
    }

    return NextResponse.json({ image: `data:image/png;base64,${b64}`, engine });
  } catch (e) {
    const err = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ image: null, engine: "none", error: err });
  }
}
