"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Sparkles, X } from "lucide-react";
import { SectionTitle } from "@/components/ui";
import { getAllCompanions, getAllScenarios, saveCustomScenario } from "@/lib/storage";
import type { Companion, Scenario } from "@/lib/types";

export default function ScenariosPage() {
  const router = useRouter();
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newEmoji, setNewEmoji] = useState("🎭");
  const [newDesc, setNewDesc] = useState("");
  const [newPrompt, setNewPrompt] = useState("");
  const [newTags, setNewTags] = useState("");

  useEffect(() => {
    setCompanions(getAllCompanions());
    setScenarios(getAllScenarios());
  }, []);

  const startScenario = (scenarioId: string, companionId: string) => {
    router.push(`/chat/new?scenario=${scenarioId}&companion=${companionId}`);
  };

  const saveNew = () => {
    const title = newTitle.trim();
    if (title.length < 3 || newDesc.trim().length < 5) return;
    const scenario: Scenario = {
      id: `custom_${Date.now().toString(36)}`,
      title,
      emoji: newEmoji || "🎭",
      description: newDesc.trim(),
      prompt: newPrompt.trim() || newDesc.trim(),
      tags: newTags ? newTags.split(",").map((t) => t.trim()).filter(Boolean) : ["custom"],
    };
    saveCustomScenario(scenario);
    setNewTitle("");
    setNewEmoji("🎭");
    setNewDesc("");
    setNewPrompt("");
    setNewTags("");
    setShowCreate(false);
    setScenarios(getAllScenarios());
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 animate-fade-up">
      <div className="flex items-center justify-between mb-1 flex-wrap gap-3">
        <div>
          <SectionTitle className="mb-1">Roleplay scenarios</SectionTitle>
          <p className="text-foreground-muted">
            Pick a scene or create your own — the mood is yours to set.
          </p>
        </div>
        <button onClick={() => setShowCreate((v) => !v)} className="btn-primary !py-2.5 !px-4 !text-sm">
          {showCreate ? <X className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
          {showCreate ? "Close" : "Create scenario"}
        </button>
      </div>

      {/* Create scenario form */}
      {showCreate && (
        <div className="glass-card p-5 mt-5 mb-6 animate-fade-in">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-pink-400" aria-hidden="true" />
            Create your own scenario
          </h3>
          <div className="flex flex-col gap-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">Title *</label>
                <input className="input-base" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Enemies to Lovers" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Emoji</label>
                <input className="input-base" value={newEmoji} onChange={(e) => setNewEmoji(e.target.value)} maxLength={4} placeholder="🎭" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Short description *</label>
              <input className="input-base" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="e.g. The tension is unbearable and neither of you will cave first." />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">AI prompt (the scene she commits to)</label>
              <textarea className="input-base resize-none" rows={2} value={newPrompt} onChange={(e) => setNewPrompt(e.target.value)} placeholder="We are rivals who can't stand each other — until a forced collaboration makes us see each other differently. She's sharp, defensive, and definitely not falling for me." />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Tags (comma-separated)</label>
              <input className="input-base" value={newTags} onChange={(e) => setNewTags(e.target.value)} placeholder="enemies-to-lovers, romantic, tension" />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowCreate(false)} className="btn-ghost !py-2 !px-4 !text-sm">Cancel</button>
              <button onClick={saveNew} disabled={newTitle.trim().length < 3 || newDesc.trim().length < 5} className="btn-primary !py-2 !px-4 !text-sm disabled:opacity-40">
                <Save className="w-4 h-4" aria-hidden="true" />
                Save scenario
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-card p-5 flex flex-col gap-3 hover:bg-white/[0.08] transition-all duration-300 animate-fade-up">
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden="true">{scenario.emoji}</span>
              <h3 className="font-semibold text-lg">{scenario.title}</h3>
            </div>
            <p className="text-sm text-foreground-muted leading-relaxed">{scenario.description}</p>
            <div className="flex flex-wrap gap-1.5 mt-auto">
              {scenario.tags.map((tag) => (
                <span key={tag} className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-foreground-muted">
                  {tag}
                </span>
              ))}
            </div>
            <div className="pt-2 border-t border-white/5">
              <p className="text-xs text-foreground-muted mb-2">Choose who plays it with:</p>
              <select
                className="input-base !py-2 text-sm"
                defaultValue=""
                aria-label={`Choose companion for ${scenario.title}`}
                onChange={(e) => {
                  if (e.target.value) startScenario(scenario.id, e.target.value);
                }}
              >
                <option value="" disabled>Select companion…</option>
                {companions.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <button
                onClick={() => startScenario(scenario.id, companions[0]?.id ?? "svetlana")}
                className="btn-primary w-full mt-3"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Start {scenario.title}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}