export type ProviderId = "mock" | "ollama" | "deepseek" | "qwen" | "glm" | "kimi" | "minimax" | "yi";

export type SpeechPattern = "casual" | "formal" | "playful" | "sarcastic" | "poetic" | "warm" | "sultry" | "bratty";

export interface PersonalityTraits {
  warmth: number; // 0-100
  playfulness: number; // 0-100
  intensity: number; // 0-100  (romantic/intimate passion)
  independence: number; // 0-100
  humor: number; // 0-100
  intellect: number; // 0-100
  loyalty: number; // 0-100
}

export interface CompanionStyle {
  hair: string;
  eyeColor: string;
  bodyType: string;
  skinTone: string;
  outfit: string;
  vibeEmoji: string;
  gradient: [string, string, string];
  // v4: explicit avatar rendering choices (used by the persona builder picker).
  avatarHair?: "wave" | "straight" | "bun" | "pony";
  avatarOutfit?: "sweater" | "dress" | "blazer" | "hoodie";
  avatarHairColor?: string;
}

export interface Companion {
  id: string;
  name: string;
  tagline: string;
  description: string;
  backstory: string;
  age: number;
  location: string;
  occupation: string;
  traits: PersonalityTraits;
  style: CompanionStyle;
  tags: string[];
  isFeatured?: boolean;
  is18plus?: boolean;
  greeting: string;
  voice: {
    pitch: number; // 0-2 (speechSynthesis pitch)
    rate: number; // 0.5-2
    voiceHint: string;
  };
  relationshipLevel: number; // 0-100 starting
  memory: string[]; // seed memories
  preferredModelId?: string; // v3: the local model she's finest-tuned/compatible with
  kinks?: string[]; // v5: adult kink profile — only active when maturity mode is on
  portraitUrl?: string; // v5: real generated portrait (public/companions/<id>.png)
  speechPattern?: SpeechPattern; // v6: how she talks — injected into the system prompt
}

export interface UserProfile {
  name: string;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "companion";
  content: string;
  createdAt: number;
  kind?: "text" | "image" | "video" | "memory" | "system";
  imageUrl?: string;
  videoUrl?: string;
}

export interface ChatSession {
  id: string;
  companionId: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  scenario?: string;
  relationshipLevel: number;
}

export interface MemoryEntry {
  id: string;
  companionId: string;
  content: string;
  createdAt: number;
  importance: "low" | "medium" | "high";
}

export interface Scenario {
  id: string;
  title: string;
  emoji: string;
  prompt: string;
  description: string;
  tags: string[];
}

export interface AppSettings {
  provider: ProviderId;
  maturityEnabled: boolean; // 18+ content gate
  userName: string;
  ttsEnabled: boolean;
  ttsRate: number;
  ttsPitch: number;
  /** True once the user saves Settings — makes the chosen provider fully explicit. */
  providerExplicitlySet?: boolean;
  // --- v2: local uncensored model workflow ---
  localModelId?: string; // id from LOCAL_MODELS catalog
  ollamaModelOverride?: string; // manual model name if not in catalog
  uncensorEnabled?: boolean; // inject community un-censor system prompt
  vramGb?: number; // user's GPU VRAM for fit guidance
  imageEngine?: "svg" | "sdwebui" | "comfyui"; // portrait generation backend
}
