import { NextResponse } from "next/server";
import { dataUrlToBase64, describeImageWithOllama, OLLAMA_VISION_MODEL } from "@/lib/media";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/**
 * Local image understanding — upload an image (data URL) and the local
 * Ollama vision model (moondream, ~0.8GB) describes it.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      image?: string;
      prompt?: string;
      model?: string;
    };
    if (!body.image) {
      return NextResponse.json({ error: "Missing image" }, { status: 400 });
    }
    const b64 = dataUrlToBase64(body.image);
    const prompt =
      body.prompt ||
      "Describe this image in detail. Mention the people, expressions, setting, colors and anything notable. Keep it under 120 words.";
    const caption = await describeImageWithOllama(b64, prompt, body.model || OLLAMA_VISION_MODEL());
    return NextResponse.json({ caption, model: body.model || OLLAMA_VISION_MODEL() });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[api/vision]", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
