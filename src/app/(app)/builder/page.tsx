"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { PrimaryButton, SectionTitle } from "@/components/ui";
import { CompanionAvatar } from "@/components/Avatar";
import { saveCustomCompanion } from "@/lib/storage";
import type { Companion, SpeechPattern } from "@/lib/types";

const EMPTY_TRAITS = {
  warmth: 70,
  playfulness: 60,
  intensity: 70,
  independence: 60,
  humor: 60,
  intellect: 70,
  loyalty: 80,
};

const SLIDER_LABELS: Array<{ key: keyof typeof EMPTY_TRAITS; label: string }> = [
  { key: "warmth", label: "Warmth" },
  { key: "playfulness", label: "Playfulness" },
  { key: "intensity", label: "Intensity / Passion" },
  { key: "independence", label: "Independence" },
  { key: "humor", label: "Humor" },
  { key: "intellect", label: "Intellect" },
  { key: "loyalty", label: "Loyalty" },
];

const HAIR_STYLES: Array<{ id: Companion["style"]["avatarHair"]; label: string }> = [
  { id: "wave", label: "Wavy" },
  { id: "straight", label: "Straight" },
  { id: "bun", label: "Bun" },
  { id: "pony", label: "Ponytail" },
];

const HAIR_COLORS: Array<{ id: string; label: string }> = [
  { id: "#1f2937", label: "Dark" },
  { id: "#92400e", label: "Brunette" },
  { id: "#312e81", label: "Black" },
  { id: "#b45309", label: "Copper" },
  { id: "#7c3aed", label: "Purple" },
  { id: "#e11d48", label: "Rose" },
];

const OUTFIT_STYLES: Array<{ id: Companion["style"]["avatarOutfit"]; label: string }> = [
  { id: "sweater", label: "Sweater" },
  { id: "dress", label: "Dress" },
  { id: "blazer", label: "Blazer" },
  { id: "hoodie", label: "Hoodie" },
];

const SPEECH_PATTERNS: Array<{ id: SpeechPattern; label: string }> = [
  { id: "casual", label: "Casual" },
  { id: "warm", label: "Warm & soft" },
  { id: "playful", label: "Playful" },
  { id: "sultry", label: "Sultry" },
  { id: "sarcastic", label: "Sarcastic" },
  { id: "poetic", label: "Poetic" },
  { id: "formal", label: "Formal" },
  { id: "bratty", label: "Bratty" },
];

const GRADIENTS: Array<{ id: [string, string, string]; label: string }> = [
  { id: ["#EC4899", "#8B5CF6", "#1E1B4B"], label: "Pink Violet" },
  { id: ["#38BDF8", "#818CF8", "#0C4A6E"], label: "Sky Indigo" },
  { id: ["#10B981", "#0D9488", "#064E3B"], label: "Emerald" },
  { id: ["#F59E0B", "#EC4899", "#4C1D95"], label: "Sunset" },
  { id: ["#A855F7", "#EC4899", "#0F172A"], label: "Neon" },
];

export default function BuilderPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [age, setAge] = useState(24);
  const [location, setLocation] = useState("");
  const [occupation, setOccupation] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [backstory, setBackstory] = useState("");
  const [greeting, setGreeting] = useState("");
  const [hair, setHair] = useState("");
  const [outfit, setOutfit] = useState("");
  const [traits, setTraits] = useState(EMPTY_TRAITS);
  // v4 visual picker
  const [avatarHair, setAvatarHair] = useState<Companion["style"]["avatarHair"]>("wave");
  const [avatarHairColor, setAvatarHairColor] = useState("#1f2937");
  const [avatarOutfit, setAvatarOutfit] = useState<Companion["style"]["avatarOutfit"]>("sweater");
  const [gradient, setGradient] = useState<[string, string, string]>(GRADIENTS[0].id);
  const [speechPattern, setSpeechPattern] = useState<SpeechPattern>("casual");

  const previewCompanion: Companion = {
    id: "preview",
    name: name.trim() || "Her",
    tagline: "Preview",
    description: "",
    backstory: "",
    age,
    location: "",
    occupation: "",
    traits,
    style: {
      hair: hair.trim() || "Long flowing hair",
      eyeColor: "Deep and warm",
      bodyType: "Perfect as she is",
      skinTone: "Radiant",
      outfit: outfit.trim() || "Something that makes you look twice",
      vibeEmoji: "💖",
      gradient,
      avatarHair,
      avatarOutfit,
      avatarHairColor,
    },
    tags: ["custom"],
    greeting: "",
    voice: { pitch: 1.1, rate: 1.0, voiceHint: "warm and soft" },
    relationshipLevel: 20,
    memory: [],
    speechPattern,
  };

  const setTrait = (key: keyof typeof EMPTY_TRAITS, value: number) => {
    setTraits({ ...traits, [key]: value });
  };

  const canSave = name.trim().length >= 2 && description.trim().length >= 10;

  const save = () => {
    if (!canSave) return;
    const id = `custom_${Date.now().toString(36)}`;
    const companion: Companion = {
      id,
      name: name.trim(),
      age,
      location: location.trim() || "Here with you",
      occupation: occupation.trim() || "Dreamer",
      tagline: tagline.trim() || "Made just for you.",
      description: description.trim(),
      backstory: backstory.trim() || description.trim(),
      greeting: greeting.trim() || "Hey. I've been waiting for you to find me. Tell me about yourself.",
      traits,
      style: {
        hair: hair.trim() || "Long flowing hair",
        eyeColor: "Deep and warm",
        bodyType: "Perfect as she is",
        skinTone: "Radiant",
        outfit: outfit.trim() || "Something that makes you look twice",
        vibeEmoji: "💖",
        gradient,
        avatarHair,
        avatarOutfit,
        avatarHairColor,
      },
      tags: ["custom"],
      voice: { pitch: 1.1, rate: 1.0, voiceHint: "warm and soft" },
      relationshipLevel: 20,
      memory: ["You just created her. She's already curious about you."],
      speechPattern,
    };
    saveCustomCompanion(companion);
    router.push(`/companions/${id}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 animate-fade-up">
      <SectionTitle className="mb-1">Create your companion</SectionTitle>
      <p className="text-foreground-muted mb-8">Design someone unforgettable — she's yours, exactly as you imagine her.</p>

      <div className="flex flex-col gap-5">
        {/* Identity */}
        <section className="glass-card p-5">
          <h2 className="font-semibold text-lg mb-4">Identity</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1.5">Name *</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} className="input-base" placeholder="Her name" />
            </div>
            <div>
              <label htmlFor="age" className="block text-sm font-medium mb-1.5">Age</label>
              <input id="age" type="number" min={18} max={99} value={age} onChange={(e) => setAge(Number(e.target.value))} className="input-base" />
            </div>
            <div>
              <label htmlFor="location" className="block text-sm font-medium mb-1.5">Location</label>
              <input id="location" value={location} onChange={(e) => setLocation(e.target.value)} className="input-base" placeholder="e.g. Paris" />
            </div>
            <div>
              <label htmlFor="occupation" className="block text-sm font-medium mb-1.5">Occupation</label>
              <input id="occupation" value={occupation} onChange={(e) => setOccupation(e.target.value)} className="input-base" placeholder="e.g. Photographer" />
            </div>
          </div>
        </section>

        {/* Personality */}
        <section className="glass-card p-5">
          <h2 className="font-semibold text-lg mb-4">Personality</h2>
          <div className="flex flex-col gap-4">
            {SLIDER_LABELS.map((s) => (
              <div key={s.key}>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor={`trait-${s.key}`} className="text-sm font-medium">{s.label}</label>
                  <span className="text-sm text-foreground-muted tabular-nums">{traits[s.key]}</span>
                </div>
                <input
                  id={`trait-${s.key}`}
                  type="range"
                  min={0}
                  max={100}
                  value={traits[s.key]}
                  onChange={(e) => setTrait(s.key, Number(e.target.value))}
                  className="w-full accent-pink-500 h-2"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Speech pattern */}
        <section className="glass-card p-5">
          <h2 className="font-semibold text-lg mb-1">How she talks</h2>
          <p className="text-sm text-foreground-muted mb-4">Her voice style — injected directly into the AI prompt.</p>
          <div className="flex flex-wrap gap-2">
            {SPEECH_PATTERNS.map((p) => (
              <button
                key={p.id}
                onClick={() => setSpeechPattern(p.id)}
                className={`chip ${speechPattern === p.id ? "chip-active" : ""}`}
                aria-pressed={speechPattern === p.id}
              >
                {p.label}
              </button>
            ))}
          </div>
        </section>

        {/* Story */}
        <section className="glass-card p-5">
          <h2 className="font-semibold text-lg mb-4">Her story</h2>
          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="tagline" className="block text-sm font-medium mb-1.5">Tagline</label>
              <input id="tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} className="input-base" placeholder="One line that makes people stop scrolling" />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium mb-1.5">About her *</label>
              <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="input-base resize-none" placeholder="What is she like? What makes her special?" />
            </div>
            <div>
              <label htmlFor="backstory" className="block text-sm font-medium mb-1.5">Backstory (optional)</label>
              <textarea id="backstory" value={backstory} onChange={(e) => setBackstory(e.target.value)} rows={3} className="input-base resize-none" placeholder="Where does she come from? What shaped her?" />
            </div>
            <div>
              <label htmlFor="greeting" className="block text-sm font-medium mb-1.5">First words to you</label>
              <input id="greeting" value={greeting} onChange={(e) => setGreeting(e.target.value)} className="input-base" placeholder="What does she say the first time you meet?" />
            </div>
          </div>
        </section>

        {/* Look */}
        <section className="glass-card p-5">
          <h2 className="font-semibold text-lg mb-1">Her look</h2>
          <p className="text-sm text-foreground-muted mb-4">Pick her style — the preview updates live.</p>

          <div className="flex items-center gap-5 mb-5">
            <CompanionAvatar companion={previewCompanion} size={144} className="ring-2 ring-pink-500/30" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{previewCompanion.name}</p>
              <p className="text-xs text-foreground-muted">Live preview — your choices below shape her avatar and the image prompts she gets.</p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Hair style</label>
              <div className="flex flex-wrap gap-2">
                {HAIR_STYLES.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => setAvatarHair(h.id)}
                    className={`chip ${avatarHair === h.id ? "chip-active" : ""}`}
                    aria-pressed={avatarHair === h.id}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Hair color</label>
              <div className="flex flex-wrap gap-2">
                {HAIR_COLORS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setAvatarHairColor(c.id)}
                    className={`chip ${avatarHairColor === c.id ? "chip-active" : ""}`}
                    aria-pressed={avatarHairColor === c.id}
                  >
                    <span className="w-3 h-3 rounded-full inline-block ring-1 ring-white/20" style={{ background: c.id }} aria-hidden="true" />
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Signature outfit</label>
              <div className="flex flex-wrap gap-2">
                {OUTFIT_STYLES.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => setAvatarOutfit(o.id)}
                    className={`chip ${avatarOutfit === o.id ? "chip-active" : ""}`}
                    aria-pressed={avatarOutfit === o.id}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Aura / gradient</label>
              <div className="flex flex-wrap gap-2">
                {GRADIENTS.map((g) => (
                  <button
                    key={g.label}
                    onClick={() => setGradient(g.id)}
                    className={`chip ${gradient === g.id ? "chip-active" : ""}`}
                    aria-pressed={gradient === g.id}
                  >
                    <span className="w-3 h-3 rounded-full inline-block ring-1 ring-white/20" style={{ background: `linear-gradient(135deg, ${g.id[0]}, ${g.id[1]}, ${g.id[2]})` }} aria-hidden="true" />
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-white/5">
              <div>
                <label htmlFor="hair" className="block text-sm font-medium mb-1.5">Describe her hair (for images)</label>
                <input id="hair" value={hair} onChange={(e) => setHair(e.target.value)} className="input-base" placeholder="e.g. Long chestnut waves" />
              </div>
              <div>
                <label htmlFor="outfit" className="block text-sm font-medium mb-1.5">Describe her outfit (for images)</label>
                <input id="outfit" value={outfit} onChange={(e) => setOutfit(e.target.value)} className="input-base" placeholder="e.g. Silk blouse, tailored jeans" />
              </div>
            </div>
          </div>
        </section>

        <PrimaryButton onClick={save} disabled={!canSave} className="w-full">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          Bring her to life
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </PrimaryButton>
      </div>
    </div>
  );
}