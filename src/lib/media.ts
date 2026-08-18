// MKAI Companion — server-side media helpers
// Local vision (Ollama moondream), static ffmpeg, frame extraction, mp4 render.

import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const OLLAMA_BASE = () => process.env.OLLAMA_BASE_URL || "http://localhost:11434";
export const OLLAMA_VISION_MODEL = () => process.env.OLLAMA_VISION_MODEL || "moondream";
export const OLLAMA_MODEL = () => process.env.OLLAMA_MODEL || "qwen2.5:3b";

/** Strip a data: URL down to raw base64. */
export function dataUrlToBase64(dataUrl: string): string {
  const idx = dataUrl.indexOf(",");
  return idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
}

export function dataUrlMime(dataUrl: string): string {
  const m = dataUrl.match(/^data:([^;]+);/);
  return m ? m[1] : "application/octet-stream";
}

/** Ask a local Ollama vision model to describe an image (base64 PNG/JPEG). */
export async function describeImageWithOllama(
  imageBase64: string,
  prompt: string,
  model: string = OLLAMA_VISION_MODEL()
): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE()}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        {
          role: "user",
          content: prompt,
          images: [imageBase64],
        },
      ],
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Vision model ${model} failed: ${res.status} ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  return (data.message?.content ?? "").trim();
}

/** Locate a usable ffmpeg binary: env override → imageio-ffmpeg → system. */
function ffmpegPath(): string {
  const fromEnv = process.env.FFMPEG_PATH;
  if (fromEnv && existsSync(fromEnv)) return fromEnv;
  try {
    // imageio-ffmpeg is an optional runtime dependency — resolve it dynamically so
    // Next.js never tries to bundle a package that may not be installed. The
    // FFMPEG_PATH env override is the primary path anyway.
    // eslint-disable-next-line @typescript-eslint/no-var-requires, no-eval
    const nodeRequire = eval("require") as (id: string) => unknown;
    const imageio = nodeRequire("imageio-ffmpeg") as { get_ffmpeg_exe?: () => string } | undefined;
    if (imageio?.get_ffmpeg_exe) {
      const p = imageio.get_ffmpeg_exe();
      if (existsSync(p)) return p;
    }
  } catch {
    /* imageio-ffmpeg not installed in this runtime */
  }
  return "ffmpeg"; // hope it's on PATH
}

function runCmd(bin: string, args: string[], timeoutMs = 120_000): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(bin, args, { timeout: timeoutMs, maxBuffer: 32 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) {
        const code = (err as NodeJS.ErrnoException).code;
        if (code === "ENOENT") {
          reject(
            new Error(
              "ffmpeg is not available yet. Download it with: ~/mkai-tools/setup-tools.sh (or brew install ffmpeg)"
            )
          );
        } else {
          reject(new Error(`${bin} ${args.slice(0, 6).join(" ")}… → ${stderr.slice(0, 400) || err.message}`));
        }
      } else {
        resolve(stdout);
      }
    });
  });
}

export interface FrameInfo {
  file: string;
  description: string;
}

/** Extract N evenly-spaced frames from a video file, describe each with the vision model. */
export async function extractAndDescribeFrames(
  videoFile: string,
  prompt: string,
  frameCount = 5
): Promise<{ frames: FrameInfo[]; tmpDir: string }> {
  const ffmpeg = ffmpegPath();
  const tmpDir = mkdtempSync(join(tmpdir(), "mkai-frames-"));
  await runCmd(ffmpeg, [
    "-hide_banner",
    "-loglevel", "error",
    "-i", videoFile,
    "-vf", `fps=1/1,scale=384:-1`,
    "-frames:v", String(frameCount),
    "-q:v", "3",
    join(tmpDir, "frame-%03d.jpg"),
  ]);

  const frames: FrameInfo[] = [];
  const files = [];
  for (let i = 1; i <= frameCount; i++) {
    const f = join(tmpDir, `frame-${String(i).padStart(3, "0")}.jpg`);
    if (existsSync(f)) files.push(f);
  }
  // Fallback: if fps filter produced fewer, read whatever exists
  if (files.length === 0) {
    for (const f of readdirSync(tmpDir)) {
      if (f.endsWith(".jpg")) files.push(join(tmpDir, f));
    }
  }
  files.sort();

  for (const f of files.slice(0, frameCount)) {
    const b64 = readFileSync(f).toString("base64");
    const description = await describeImageWithOllama(b64, prompt).catch((e) => `[frame error: ${e.message}]`);
    frames.push({ file: f, description });
  }
  return { frames, tmpDir };
}

export function writeTempFile(dataUrl: string, ext: string): string {
  const tmpDir = mkdtempSync(join(tmpdir(), "mkai-upload-"));
  const b64 = dataUrlToBase64(dataUrl);
  const file = join(tmpDir, `upload.${ext}`);
  writeFileSync(file, Buffer.from(b64, "base64"));
  return file;
}

export function cleanupDir(dir: string) {
  try {
    rmSync(dir, { recursive: true, force: true });
  } catch {
    /* best effort */
  }
}

/** Render an mp4 (Ken Burns pan/zoom over still frames) via ffmpeg. Returns the output file. */
export async function renderSlideshowVideo(
  imageFiles: string[],
  outputFile: string,
  secondsPerImage = 2.4,
  fps = 14
): Promise<string> {
  const ffmpeg = ffmpegPath();
  const tmpDir = mkdtempSync(join(tmpdir(), "mkai-vidgen-"));
  const listFile = join(tmpDir, "files.txt");
  writeFileSync(listFile, imageFiles.map((f) => `file '${f.replaceAll("'", "'\\''")}'`).join("\n"));
  await runCmd(ffmpeg, [
    "-hide_banner",
    "-loglevel", "error",
    "-f", "concat",
    "-safe", "0",
    "-i", listFile,
    "-vf",
    "scale=512:512:force_original_aspect_ratio=increase,crop=512:512,zoompan=z='min(zoom+0.0015,1.15)':d=34:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=512x512:fps=14,format=yuv420p",
    "-t", String(Math.max(1, imageFiles.length * secondsPerImage)),
    "-r", String(fps),
    "-c:v", "libx264",
    "-preset", "veryfast",
    "-pix_fmt", "yuv420p",
    "-y",
    outputFile,
  ]);
  cleanupDir(tmpDir);
  return outputFile;
}

/** Generate a solid-color PNG frame via ffmpeg's lavfi color source (real frame, works everywhere). */
export async function generateColorFrame(file: string, color: string, width: number, height: number): Promise<string> {
  const ffmpeg = ffmpegPath();
  await runCmd(ffmpeg, [
    "-hide_banner",
    "-loglevel", "error",
    "-f", "lavfi",
    "-i", `color=c=${color.replace("#", "0x")}:s=${width}x${height}:d=0.5`,
    "-frames:v", "1",
    "-y",
    file,
  ]);
  return file;
}

/** Encode a file to a data URL for returning to the browser. */
export function fileToDataUrl(file: string, mime: string): string {
  const b64 = readFileSync(file).toString("base64");
  return `data:${mime};base64,${b64}`;
}
