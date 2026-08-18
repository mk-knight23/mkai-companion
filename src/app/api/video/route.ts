import { NextResponse } from "next/server";
import {
  cleanupDir,
  dataUrlMime,
  extractAndDescribeFrames,
  OLLAMA_VISION_MODEL,
  writeTempFile,
} from "@/lib/media";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Local video understanding — upload a video (data URL), extract frames with
 * ffmpeg, and let the local vision model (moondream) describe what's happening.
 */
export async function POST(req: Request) {
  let videoFile: string | null = null;
  let tmpDir: string | null = null;
  try {
    const body = (await req.json().catch(() => ({}))) as {
      video?: string;
      prompt?: string;
      frames?: number;
    };
    if (!body.video) {
      return NextResponse.json({ error: "Missing video" }, { status: 400 });
    }

    const mime = dataUrlMime(body.video);
    const ext = mime.includes("mp4") ? "mp4" : mime.includes("webm") ? "webm" : mime.includes("quicktime") ? "mov" : "mp4";
    videoFile = writeTempFile(body.video, ext);

    const prompt =
      body.prompt ||
      "Describe exactly what is happening in this video frame. Mention people, actions, setting, mood, and anything notable. Keep each description under 60 words.";

    const result = await extractAndDescribeFrames(videoFile, prompt, Math.min(8, Math.max(3, body.frames ?? 5)));
    tmpDir = result.tmpDir;

    const frameDescriptions = result.frames.map((f) => f.description).join("\n\n");

    // Summarize what the model saw into one coherent reading.
    const summary = await summarizeFrames(frameDescriptions).catch(() => frameDescriptions.slice(0, 800));

    return NextResponse.json({
      summary,
      frameCount: result.frames.length,
      frames: result.frames.map((f) => ({ description: f.description })),
      model: OLLAMA_VISION_MODEL(),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[api/video]", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  } finally {
    if (videoFile) cleanupDir(videoFile.replace(/upload\.[a-z0-9]+$/, ""));
    if (tmpDir) cleanupDir(tmpDir);
  }
}

async function summarizeFrames(descriptions: string): Promise<string> {
  const res = await fetch(`${process.env.OLLAMA_BASE_URL || "http://localhost:11434"}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(60_000),
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL || "qwen2.5:3b",
      stream: false,
      messages: [
        {
          role: "user",
          content: `Here are descriptions of frames from a short video:\n\n${descriptions}\n\nWrite a concise, natural summary (under 150 words) of what is happening in this video, as if telling a friend.`,
        },
      ],
    }),
  });
  if (!res.ok) throw new Error(`summarize failed ${res.status}`);
  const data = await res.json();
  return (data.message?.content ?? "").trim();
}
