// MKAI Companion — Chinese + Open-Source Cheap Model Catalog
// All providers are OpenAI-compatible chat/completions endpoints,
// with per-megatoken pricing well under $5 (most under $1).

export type CheapProviderId = "deepseek" | "qwen" | "glm" | "kimi" | "minimax" | "yi";

export interface CheapProvider {
  id: CheapProviderId;
  label: string;
  origin: string; // Chinese company
  hfRepo: string; // open weights on HuggingFace
  baseUrl: string;
  envKey: string; // env var name for the API key
  envKeyAlt?: string; // alternate env var name (some users export vendor keys)
  defaultModel: string;
  model: string; // OpenAI-compatible model name
  pricePerMTokensIn: number; // USD per 1M input tokens (approx list price)
  pricePerMTokensOut: number; // USD per 1M output tokens
  freeTier: boolean;
  notes: string;
}

export const CHEAP_PROVIDERS: CheapProvider[] = [
  {
    id: "deepseek",
    label: "DeepSeek V3 / R1",
    origin: "深度求索 · Hangzhou",
    hfRepo: "deepseek-ai/DeepSeek-V3",
    baseUrl: "https://api.deepseek.com/v1",
    envKey: "DEEPSEEK_API_KEY",
    defaultModel: "deepseek-chat",
    model: "deepseek-chat",
    pricePerMTokensIn: 0.27,
    pricePerMTokensOut: 1.1,
    freeTier: false,
    notes: "Best all-round cheap Chinese model. R1 reasoning via deepseek-reasoner.",
  },
  {
    id: "qwen",
    label: "Qwen / DashScope",
    origin: "阿里云 · Alibaba",
    hfRepo: "Qwen/Qwen2.5-72B-Instruct",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    envKey: "QWEN_API_KEY",
    envKeyAlt: "ALIBABA_API_KEY",
    defaultModel: "qwen-plus",
    model: "qwen-plus",
    pricePerMTokensIn: 0.11,
    pricePerMTokensOut: 0.35,
    freeTier: true,
    notes: "Open weights to 72B. DashScope free tier for qwen-turbo / qwen-plus.",
  },
  {
    id: "glm",
    label: "GLM-4-Flash (FREE)",
    origin: "智谱 AI · Zhipu",
    hfRepo: "zai-org/GLM-4.5",
    baseUrl: "https://open.bigmodel.cn/api/paas/v4",
    envKey: "GLM_API_KEY",
    envKeyAlt: "ZAI_API_KEY",
    defaultModel: "glm-4-flash",
    model: "glm-4-flash",
    pricePerMTokensIn: 0,
    pricePerMTokensOut: 0,
    freeTier: true,
    notes: "glm-4-flash is 100% FREE. Best free Chinese option for companion chat.",
  },
  {
    id: "kimi",
    label: "Kimi K2",
    origin: "月之暗面 · Moonshot",
    hfRepo: "moonshotai/Kimi-K2-Instruct",
    baseUrl: "https://api.moonshot.cn/v1",
    envKey: "KIMI_API_KEY",
    defaultModel: "kimi-k2-instruct",
    model: "kimi-k2-instruct",
    pricePerMTokensIn: 0.6,
    pricePerMTokensOut: 2.5,
    freeTier: false,
    notes: "1T MoE, MIT open weights on HF. Excellent prose. Paid but cheap.",
  },
  {
    id: "minimax",
    label: "MiniMax-Text-01",
    origin: "MiniMax",
    hfRepo: "MiniMaxAI/MiniMax-Text-01",
    baseUrl: "https://api.minimax.chat/v1",
    envKey: "MINIMAX_API_KEY",
    defaultModel: "MiniMax-Text-01",
    model: "MiniMax-Text-01",
    pricePerMTokensIn: 0.2,
    pricePerMTokensOut: 1.1,
    freeTier: false,
    notes: "456B MoE with 4M token context. Extremely cheap for its size.",
  },
  {
    id: "yi",
    label: "Yi-Large",
    origin: "零一万物 · 01.AI",
    hfRepo: "01-ai/Yi-1.5-34B-Chat",
    baseUrl: "https://api.lingyiwanwu.com/v1",
    envKey: "YI_API_KEY",
    defaultModel: "yi-large",
    model: "yi-large",
    pricePerMTokensIn: 0.3,
    pricePerMTokensOut: 0.9,
    freeTier: false,
    notes: "Yi-1.5 open weights on HF (6B to 34B). Cheap API.",
  },
];

export const getCheapProvider = (id: CheapProviderId): CheapProvider | undefined =>
  CHEAP_PROVIDERS.find((p) => p.id === id);

/** Resolve a provider's API key, checking the primary env var then the alias. */
export function providerKey(cfg: CheapProvider): string | undefined {
  const direct = process.env[cfg.envKey];
  if (direct?.trim()) return direct.trim();
  if (cfg.envKeyAlt) {
    const alt = process.env[cfg.envKeyAlt];
    if (alt?.trim()) return alt.trim();
  }
  return undefined;
}

/** All Chinese model API keys configured in env (non-empty). */
export function configuredCheapProviders(): CheapProvider[] {
  return CHEAP_PROVIDERS.filter((p) => typeof process !== "undefined" && Boolean(providerKey(p)));
}

/** The cheapest available provider by input price (free first). */
export function cheapestAvailableProvider(): CheapProvider | undefined {
  const cfg = configuredCheapProviders();
  return cfg.sort((a, b) => a.pricePerMTokensIn - b.pricePerMTokensIn)[0];
}