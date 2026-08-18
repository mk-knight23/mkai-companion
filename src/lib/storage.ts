import type { AppSettings, ChatSession, Companion, MemoryEntry, Scenario, UserProfile } from "./types";
import { COMPANIONS, getCompanion } from "./personas";
import { SCENARIOS } from "./scenarios";

const KEYS = {
  sessions: "mkai.sessions",
  settings: "mkai.settings",
  profile: "mkai.profile",
  companions: "mkai.custom.companions",
  memories: "mkai.memories",
};

export const DEFAULT_SETTINGS: AppSettings = {
  provider: "mock",
  maturityEnabled: false,
  userName: "",
  ttsEnabled: false,
  ttsRate: 1,
  ttsPitch: 1,
  uncensorEnabled: false,
  vramGb: 8,
  imageEngine: "svg",
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// --- Settings ---
export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...safeParse<Partial<AppSettings>>(localStorage.getItem(KEYS.settings), {}) };
}

export function saveSettings(settings: AppSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

// --- Profile ---
export function loadProfile(): UserProfile {
  if (typeof window === "undefined") return { name: "", createdAt: 0 };
  return safeParse<UserProfile>(localStorage.getItem(KEYS.profile), { name: "", createdAt: 0 });
}

export function saveProfile(profile: UserProfile) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

// --- Sessions ---
export function loadSessions(): ChatSession[] {
  if (typeof window === "undefined") return [];
  return safeParse<ChatSession[]>(localStorage.getItem(KEYS.sessions), []);
}

export function saveSessions(sessions: ChatSession[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.sessions, JSON.stringify(sessions));
}

export function getSession(id: string): ChatSession | undefined {
  return loadSessions().find((s) => s.id === id);
}

export function upsertSession(session: ChatSession) {
  const sessions = loadSessions();
  const idx = sessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) {
    sessions[idx] = session;
  } else {
    sessions.unshift(session);
  }
  saveSessions(sessions);
}

export function deleteSession(id: string) {
  saveSessions(loadSessions().filter((s) => s.id !== id));
}

export function createSession(companionId: string, scenarioPrompt?: string): ChatSession {
  const now = Date.now();
  const session: ChatSession = {
    id: `chat_${now}_${Math.random().toString(36).slice(2, 7)}`,
    companionId,
    title: scenarioPrompt ? "Roleplay session" : "New conversation",
    messages: [],
    createdAt: now,
    updatedAt: now,
    scenario: scenarioPrompt,
    relationshipLevel: getCompanion(companionId)?.relationshipLevel ?? 20,
  };
  return session;
}

// --- Downloads / exports ---
export function exportAllData() {
  if (typeof window === "undefined") return;
  const data = {
    settings: loadSettings(),
    profile: loadProfile(),
    sessions: loadSessions(),
    memories: safeParse<MemoryEntry[]>(localStorage.getItem(KEYS.memories), []),
    customCompanions: loadCustomCompanions(),
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "mkai-companion-backup.json";
  a.click();
  URL.revokeObjectURL(url);
}

/** Restore a backup produced by exportAllData(). Returns the count of items restored. */
export function importAllData(json: string): { ok: boolean; sessions: number; memories: number; companions: number } {
  if (typeof window === "undefined") return { ok: false, sessions: 0, memories: 0, companions: 0 };
  try {
    const data = JSON.parse(json) as {
      settings?: Partial<AppSettings>;
      profile?: UserProfile;
      sessions?: ChatSession[];
      memories?: MemoryEntry[];
      customCompanions?: Companion[];
    };

    if (!data || typeof data !== "object") throw new Error("Not a valid MKAI backup file.");

    if (data.settings) saveSettings({ ...DEFAULT_SETTINGS, ...data.settings });
    if (data.profile) saveProfile(data.profile);
    if (Array.isArray(data.sessions)) saveSessions(data.sessions);
    if (Array.isArray(data.memories)) localStorage.setItem(KEYS.memories, JSON.stringify(data.memories));
    if (Array.isArray(data.customCompanions)) {
      localStorage.setItem(KEYS.companions, JSON.stringify(data.customCompanions));
    }

    return {
      ok: true,
      sessions: Array.isArray(data.sessions) ? data.sessions.length : 0,
      memories: Array.isArray(data.memories) ? data.memories.length : 0,
      companions: Array.isArray(data.customCompanions) ? data.customCompanions.length : 0,
    };
  } catch {
    return { ok: false, sessions: 0, memories: 0, companions: 0 };
  }
}

// --- Custom companions ---
export function loadCustomCompanions(): Companion[] {
  if (typeof window === "undefined") return [];
  return safeParse<Companion[]>(localStorage.getItem(KEYS.companions), []);
}

export function saveCustomCompanion(companion: Companion) {
  const all = loadCustomCompanions();
  const idx = all.findIndex((c) => c.id === companion.id);
  if (idx >= 0) all[idx] = companion;
  else all.push(companion);
  localStorage.setItem(KEYS.companions, JSON.stringify(all));
}

export function getAllCompanions(): Companion[] {
  return [...loadCustomCompanions(), ...COMPANIONS];
}

// --- Custom scenarios ---
const SCENARIO_KEY = "mkai.custom.scenarios";

export function loadCustomScenarios(): Scenario[] {
  if (typeof window === "undefined") return [];
  return safeParse<Scenario[]>(localStorage.getItem(SCENARIO_KEY), []);
}

export function saveCustomScenario(scenario: Scenario) {
  const all = loadCustomScenarios();
  const idx = all.findIndex((s) => s.id === scenario.id);
  if (idx >= 0) all[idx] = scenario;
  else all.push(scenario);
  localStorage.setItem(SCENARIO_KEY, JSON.stringify(all));
}

export function deleteCustomScenario(id: string) {
  localStorage.setItem(SCENARIO_KEY, JSON.stringify(loadCustomScenarios().filter((s) => s.id !== id)));
}

export function getAllScenarios(): Scenario[] {
  return [...loadCustomScenarios(), ...SCENARIOS];
}

export function findScenario(id: string): Scenario | undefined {
  return loadCustomScenarios().find((s) => s.id === id) ?? SCENARIOS.find((s) => s.id === id);
}
