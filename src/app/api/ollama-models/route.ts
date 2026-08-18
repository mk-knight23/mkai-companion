import { NextResponse } from "next/server";
import { LOCAL_MODELS } from "@/lib/local-models";

export async function GET() {
  const base = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
  let installed: string[] = [];
  let error: string | null = null;

  try {
    const res = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      installed = (data.models ?? []).map((m: { name: string }) => m.name.split(":")[0]);
    } else {
      error = `Ollama responded ${res.status}`;
    }
  } catch (e) {
    error = "Ollama is not running locally. Start it with: ollama serve";
  }

  // Cross-reference installed names with catalog ids (fuzzy) and flag pull status.
  const catalogWithStatus = LOCAL_MODELS.map((m) => {
    const cmd = m.ollamaCommand?.replace("ollama pull ", "") ?? "";
    const baseName = cmd.split(":")[0].toLowerCase();
    const installedMatch = installed.some(
      (i) => i.toLowerCase() === baseName || baseName.startsWith(i.toLowerCase()) || i.toLowerCase().startsWith(baseName)
    );
    return { ...m, installed: installedMatch };
  });

  return NextResponse.json({ ollamaOnline: !error, error, installed: installed.sort(), models: catalogWithStatus });
}