import type { ChatMessage, Companion, MemoryEntry } from "./types";

const MEMORY_KEY = "mkai.memories";

export function loadMemories(): MemoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(MEMORY_KEY);
    return raw ? (JSON.parse(raw) as MemoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveMemories(memories: MemoryEntry[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(MEMORY_KEY, JSON.stringify(memories));
}

export function getMemoriesFor(companionId: string): MemoryEntry[] {
  return loadMemories()
    .filter((m) => m.companionId === companionId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function addMemory(companionId: string, content: string, importance: MemoryEntry["importance"] = "medium") {
  const memories = loadMemories();
  const entry: MemoryEntry = {
    id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    companionId,
    content,
    createdAt: Date.now(),
    importance,
  };
  saveMemories([entry, ...memories]);
  return entry;
}

export function deleteMemory(id: string) {
  saveMemories(loadMemories().filter((m) => m.id !== id));
}

export function updateMemory(id: string, patch: Partial<Pick<MemoryEntry, "content" | "importance">>) {
  saveMemories(
    loadMemories().map((m) => (m.id === id ? { ...m, ...patch } : m))
  );
}

export function seedDefaultsIfEmpty(companionId: string, companion: Companion) {
  const existing = loadMemories().filter((m) => m.companionId === companionId);
  if (existing.length > 0) return;
  const seeded: MemoryEntry[] = companion.memory.map((content, i) => ({
    id: `mem_seed_${companionId}_${i}`,
    companionId,
    content,
    createdAt: Date.now() - (i + 1) * 86400000,
    importance: i === 0 ? ("high" as const) : ("medium" as const),
  }));
  saveMemories([...seeded, ...loadMemories()]);
}

/** Extract candidate memories from a user message. */
export function extractMemories(message: string, companionId: string): string[] {
  const lower = message.toLowerCase();
  const candidates: string[] = [];
  const facts: Array<[RegExp, (m: RegExpMatchArray) => string]> = [
    [/i (?:am|'m) (?:from |based in )?([a-z ]{2,30})/, (m) => `You told me you are from ${m[1].trim()}.`],
    [/my name is ([a-z ]{2,20})/i, (m) => `You told me your name is ${m[1].trim()}.`],
    [/i (?:love|like|enjoy) ([a-z ]{2,30})/, (m) => `You love ${m[1].trim()}.`],
    [/i (?:work|work as|am a) (?:at |as )?([a-z ]{2,30})/, (m) => `You work as ${m[1].trim()}.`],
    [/i (?:have|had) (?:a |an )?([a-z ]{2,30})/, (m) => `You mentioned you have ${m[1].trim()}.`],
    [/my birthday is ([^,.!?]{4,30})/, (m) => `Your birthday is ${m[1].trim()}.`],
    [/i (?:hate|dislike) ([a-z ]{2,30})/, (m) => `You don't like ${m[1].trim()}.`],
  ];
  for (const [re, fmt] of facts) {
    const match = lower.match(re);
    if (match && match[1].trim().length > 2 && !["you", "it", "this", "that"].includes(match[1].trim())) {
      candidates.push(fmt(match));
    }
  }
  return candidates;
}

/** Build the memory context block injected into the AI prompt. */
export function buildMemoryContext(
  companionId: string,
  companion: Companion,
  memories?: MemoryEntry[]
): string {
  // Memories come from the browser (localStorage) — pass them in from the
  // client request so the server-side gateway can actually use them.
  const memoryEntries = memories ?? getMemoriesFor(companionId);
  if (memoryEntries.length === 0) return "";
  const lines = memoryEntries
    .slice(0, 12)
    .map((m) => `- ${m.content}`)
    .join("\n");
  return `\n\n[Your memories of the user — treat these as things you genuinely remember and reference them naturally in conversation:]\n${lines}`;
}

/** Extract companion-relation context (last several messages). */
export function buildRecentContext(messages: ChatMessage[], max = 8): string {
  const recent = messages.slice(-max);
  if (recent.length === 0) return "";
  return recent
    .map((m) => `${m.role === "user" ? "User" : "You"}: ${m.content}`)
    .join("\n");
}