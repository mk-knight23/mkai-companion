"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Brain, Heart, MapPin, MessageCircle, NotebookText, Send, Volume2 } from "lucide-react";
import { CompanionAvatar } from "@/components/Avatar";
import { BackButton, GhostButton, PrimaryButton, TraitBar } from "@/components/ui";
import { getCompanion } from "@/lib/personas";
import { LOCAL_MODELS } from "@/lib/local-models";
import { addMemory, loadMemories } from "@/lib/memory";
import { loadCustomCompanions } from "@/lib/storage";

const TRAIT_LABELS: Record<string, string> = {
  warmth: "Warmth",
  playfulness: "Playfulness",
  intensity: "Intensity",
  independence: "Independence",
  humor: "Humor",
  intellect: "Intellect",
  loyalty: "Loyalty",
};

export default function CompanionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [note, setNote] = useState("");
  const [notesVersion, setNotesVersion] = useState(0);
  const companion = getCompanion(id) ?? loadCustomCompanions().find((c) => c.id === id);

  if (!companion) {
    notFound();
  }

  // Shared notes: user-written notes + her seed memories (Nomi-style memory space).
  const sharedNotes = loadMemories()
    .filter((m) => m.companionId === id)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);

  const saveNote = () => {
    const content = note.trim();
    if (content.length < 2) return;
    addMemory(id, content, "high");
    setNote("");
    setNotesVersion((v) => v + 1);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 animate-fade-up">
      <div className="flex items-center gap-3 mb-6">
        <BackButton href="/companions" />
        <span className="text-sm text-foreground-muted">Companion profile</span>
      </div>

      <div className="glass-card overflow-hidden">
        <div
          className="h-44 md:h-60 relative"
          style={
            companion.portraitUrl
              ? undefined
              : { background: `linear-gradient(135deg, ${companion.style.gradient[0]}, ${companion.style.gradient[1]}, ${companion.style.gradient[2]})` }
          }
          aria-hidden="true"
        >
          {companion.portraitUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={companion.portraitUrl}
              alt=""
              className="w-full h-full object-cover object-top"
              loading="lazy"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/40 to-transparent" aria-hidden="true" />
        </div>

        <div className="p-5 md:p-8 -mt-12 relative">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <CompanionAvatar companion={companion} size={144} className="ring-4 ring-deep" />
            <div className="flex-1 pb-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="font-display text-4xl md:text-5xl font-bold">{companion.name}</h1>
                {companion.isFeatured && (
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30">
                    Featured
                  </span>
                )}
                {companion.is18plus && (
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                    18+
                  </span>
                )}
              </div>
              <p className="text-foreground-muted mt-1">{companion.tagline}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-foreground-muted flex-wrap">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  {companion.location}
                </span>
                <span>{companion.age} yrs old</span>
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  {companion.occupation}
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-soft" aria-hidden="true" />
                  Online now
                </span>
              </div>
            </div>
            <div className="sm:pb-1">
              <PrimaryButton onClick={() => router.push(`/chat/new?companion=${companion.id}`)}>
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Start chatting
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PrimaryButton>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mt-8">
            <div>
              <h2 className="font-semibold text-lg mb-3">About her</h2>
              <p className="text-foreground-muted leading-relaxed">{companion.description}</p>

              <h2 className="font-semibold text-lg mt-6 mb-3">Her story</h2>
              <p className="text-foreground-muted leading-relaxed">{companion.backstory}</p>

              <div className="flex flex-wrap gap-2 mt-6">
                {companion.tags.map((tag) => (
                  <span key={tag} className="chip cursor-default">{tag}</span>
                ))}
              </div>

              {companion.kinks && companion.kinks.length > 0 && (
                <div className="glass-card mt-4 p-4 border-red-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg" aria-hidden="true">🔥</span>
                    <p className="text-sm font-medium">Her kinks (unlocked in Mature mode)</p>
                  </div>
                  <ul className="flex flex-wrap gap-1.5">
                    {companion.kinks.map((k) => (
                      <li key={k} className="text-[11px] px-2 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-200/90">
                        {k}
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-foreground-muted/70 mt-2">
                    Enable Mature Content mode in Settings and she'll be fully in character. Consent-first, always.
                  </p>
                </div>
              )}
            </div>

            <div>
              <h2 className="font-semibold text-lg mb-3">Personality</h2>
              <div className="flex flex-col gap-3">
                {Object.entries(companion.traits).map(([key, value]) => (
                  <TraitBar key={key} label={TRAIT_LABELS[key] ?? key} value={value} />
                ))}
              </div>

              <h2 className="font-semibold text-lg mt-6 mb-3">Style</h2>
              <div className="text-sm text-foreground-muted space-y-1.5">
                <p>{companion.style.hair}</p>
                <p>Eye color: {companion.style.eyeColor}</p>
                <p>Outfit: {companion.style.outfit}</p>
              </div>

              <h2 className="font-semibold text-lg mt-6 mb-3">Voice</h2>
              <div className="flex items-center gap-2.5 text-sm text-foreground-muted">
                <Volume2 className="w-4 h-4 text-pink-400" aria-hidden="true" />
                {companion.voice.voiceHint}
              </div>

              {companion.speechPattern && (
                <>
                  <h2 className="font-semibold text-lg mt-6 mb-3">How she talks</h2>
                  <div className="chip chip-active cursor-default capitalize text-sm">{companion.speechPattern}</div>
                </>
              )}

              <div className="glass-card mt-6 p-4 flex items-center gap-3">
                <Heart className="w-5 h-5 text-pink-400 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium">Relationship: {companion.relationshipLevel}/100</p>
                  <p className="text-xs text-foreground-muted">She's curious about you. Earn her trust and watch it grow.</p>
                </div>
              </div>

              {/* v3: Her brain — the model she's linked to */}
              {companion.preferredModelId && (
                <div className="glass-card mt-4 p-4 border-pink-500/20">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500/20 to-violet-600/20 border border-white/10 flex items-center justify-center shrink-0">
                      <Brain className="w-5 h-5 text-pink-400" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Her brain: {LOCAL_MODELS.find((m) => m.id === companion.preferredModelId)?.name ?? companion.preferredModelId}</p>
                      <p className="text-xs text-foreground-muted mt-0.5">
                        {LOCAL_MODELS.find((m) => m.id === companion.preferredModelId)?.methodNote ?? "A community-tested local model."}
                      </p>
                      <p className="text-[11px] text-foreground-muted/70 mt-1.5">
                        Runs free & uncensored via Ollama — install once, and she's ready. No tech needed.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="glass-card mt-6 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <NotebookText className="w-5 h-5 text-violet-400 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-medium">Shared notes</p>
                    <p className="text-[11px] text-foreground-muted">She remembers what you write here — and she reads it before every reply.</p>
                  </div>
                </div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  className="input-base resize-none !py-2 !text-sm"
                  placeholder={`Write ${companion.name} a note… e.g. "I'm nervous about my interview Friday."`}
                  aria-label={`Write ${companion.name} a note`}
                />
                <button
                  onClick={saveNote}
                  disabled={note.trim().length < 2}
                  className="btn-primary !py-2 !px-3 !text-xs mt-2 disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  Save note
                </button>
                {sharedNotes.length > 0 && (
                  <ul className="mt-3 flex flex-col gap-2" key={notesVersion}>
                    {sharedNotes.map((m) => (
                      <li key={m.id} className="text-xs text-foreground-muted bg-white/[0.03] border border-white/5 rounded-lg px-3 py-2 leading-relaxed">
                        {m.content}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Link href="/builder" className="block mt-4">
                <GhostButton className="w-full">Create your own companion</GhostButton>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}