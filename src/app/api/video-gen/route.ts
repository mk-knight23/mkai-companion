import { NextResponse } from "next/server";
import { mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { comfyOnline, generateWithComfy } from "@/lib/comfy";
import { cleanupDir, dataUrlToBase64, fileToDataUrl, generateColorFrame, renderSlideshowVideo } from "@/lib/media";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // Hobby plan cap is 300s

/**
 * Local video generation (4GB-safe path):
 *   1. Generate N frames locally with ComfyUI (SD1.5) — real images from the
 *      local diffusion model, distinct seeds for subtle motion variety.
 *   2. Render them into an mp4 with ffmpeg (Ken Burns pan/zoom).
 * If ComfyUI is offline we fall back to stylized SVG frames so the flow always
 * returns a real playable mp4.
 */
export async function POST(req: Request) {
  const tmpDir = mkdtempSync(join(tmpdir(), "mkai-vidgen-"));
  try {
    const body = (await req.json().catch(() => ({}))) as {
      prompt?: string;
      frames?: number;
      secondsPerImage?: number;
      width?: number;
      height?: number;
    };

    const prompt = body.prompt?.trim() || "a beautiful cinematic scene";
    const frameCount = Math.min(4, Math.max(2, body.frames ?? 3));
    const width = Math.min(768, Math.max(384, body.width ?? 512));
    const height = Math.min(768, Math.max(384, body.height ?? 512));

    const imageFiles: string[] = [];
    const online = await comfyOnline();
    let engine = "comfyui";

    for (let i = 0; i < frameCount; i++) {
      const variation = i === 0 ? "" : `, subtle motion, different angle`;
      if (online) {
        try {
          const result = await generateWithComfy({
            prompt: `${prompt}${variation}`,
            width,
            height,
            steps: 18,
            seed: 1000 + i * 9999,
          });
          const file = join(tmpDir, `frame-${i}.png`);
          writeFileSync(file, Buffer.from(dataUrlToBase64(result.image), "base64"));
          imageFiles.push(file);
          continue;
        } catch {
          engine = "svg-fallback";
        }
      } else {
        engine = "svg-fallback";
      }

      // Instant stylized fallback frame (real PNG via ffmpeg color source) so the
      // flow always returns a playable mp4 even if ComfyUI is still installing.
      const colors = ["#7c3aed", "#ec4899", "#06b6d4", "#f59e0b"];
      const color = colors[i % colors.length];
      const file = join(tmpDir, `frame-${i}.png`);
      await generateColorFrame(file, color, width, height);
      imageFiles.push(file);
    }

    if (imageFiles.length === 0) {
      return NextResponse.json({ error: "No frames could be generated" }, { status: 500 });
    }

    const outputFile = join(tmpDir, "video.mp4");
    await renderSlideshowVideo(imageFiles, outputFile, body.secondsPerImage ?? 2.4);

    if (!existsSync(outputFile)) {
      return NextResponse.json({ error: "Video render produced no output" }, { status: 500 });
    }

    return NextResponse.json({
      video: fileToDataUrl(outputFile, "video/mp4"),
      engine,
      frames: frameCount,
      prompt,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[api/video-gen]", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  } finally {
    cleanupDir(tmpDir);
  }
}
