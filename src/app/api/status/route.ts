import { NextResponse } from "next/server";
import { configuredCheapProviders, getCheapProvider, providerKey } from "@/lib/chinese-models";

export const dynamic = "force-dynamic";

export async function GET() {
  // Which real providers are actually configured/available?
  const have = (k?: string) => Boolean(k && k.trim().length > 10);
  const haveCfg = (id: Parameters<typeof getCheapProvider>[0]) => have(providerKey(getCheapProvider(id)!));

  const providers = {
    mock: true, // demo only — never automatic
    ollama: false,
    deepseek: haveCfg("deepseek"),
    qwen: haveCfg("qwen"),
    glm: haveCfg("glm"),
    kimi: haveCfg("kimi"),
    minimax: haveCfg("minimax"),
    yi: haveCfg("yi"),
  };

  // Probe local Ollama quickly (1.2s cap).
  let ollamaOnline = false;
  let ollamaModels: string[] = [];
  try {
    const base = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
    const r = await fetch(`${base}/api/tags`, { signal: AbortSignal.timeout(1200) });
    if (r.ok) {
      const data = await r.json();
      ollamaOnline = true;
      ollamaModels = (data.models ?? []).map((m: { name: string }) => m.name);
    }
  } catch {
    ollamaOnline = false;
  }
  providers.ollama = ollamaOnline;

  const realEnabled =
    providers.ollama || configuredCheapProviders().length > 0;

  return NextResponse.json({
    realEnabled,
    providers,
    configuredChinese: configuredCheapProviders().map((p) => ({ id: p.id, label: p.label, priceIn: p.pricePerMTokensIn, free: p.freeTier })),
    ollamaOnline,
    ollamaModels,
    defaultModel: process.env.OLLAMA_MODEL || "qwen2.5:3b",
  });
}
