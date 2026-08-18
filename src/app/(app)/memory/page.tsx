"use client";

import { useEffect, useState } from "react";
import { Check, Filter, Heart, Pencil, Plus, Trash2, X } from "lucide-react";
import { EmptyState, SectionTitle, Chip } from "@/components/ui";
import { addMemory, deleteMemory, loadMemories, updateMemory } from "@/lib/memory";
import { getAllCompanions } from "@/lib/storage";
import { CompanionAvatar } from "@/components/Avatar";
import type { Companion, MemoryEntry } from "@/lib/types";

const IMPORTANCE_META: Record<MemoryEntry["importance"], { label: string; cls: string }> = {
  high: { label: "Important", cls: "bg-pink-500/20 text-pink-300 border-pink-500/30" },
  medium: { label: "Noted", cls: "bg-violet-500/20 text-violet-300 border-violet-500/30" },
  low: { label: "Fleeting", cls: "bg-white/5 text-foreground-muted border-white/10" },
};

function formatDate(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  if (sameDay) return `Today, ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
  return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

export default function MemoryPage() {
  const [memories, setMemories] = useState<MemoryEntry[]>([]);
  const [filter, setFilter] = useState<MemoryEntry["importance"] | "all">("all");
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editImportance, setEditImportance] = useState<MemoryEntry["importance"]>("medium");
  // "Add memory" form state
  const [showAdd, setShowAdd] = useState(false);
  const [addCompanionId, setAddCompanionId] = useState("");
  const [addContent, setAddContent] = useState("");
  const [addImportance, setAddImportance] = useState<MemoryEntry["importance"]>("medium");

  useEffect(() => {
    setMemories(loadMemories().sort((a, b) => b.createdAt - a.createdAt));
    setCompanions(getAllCompanions());
  }, []);

  const refresh = () => setMemories(loadMemories().sort((a, b) => b.createdAt - a.createdAt));

  const remove = (id: string) => {
    deleteMemory(id);
    refresh();
  };

  const startEdit = (mem: MemoryEntry) => {
    setEditingId(mem.id);
    setEditContent(mem.content);
    setEditImportance(mem.importance);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (editContent.trim().length > 0) {
      updateMemory(editingId, { content: editContent.trim(), importance: editImportance });
    }
    setEditingId(null);
    refresh();
  };

  const saveAdd = () => {
    const content = addContent.trim();
    if (content.length < 3 || !addCompanionId) return;
    addMemory(addCompanionId, content, addImportance);
    setAddContent("");
    setShowAdd(false);
    refresh();
  };

  const filtered = filter === "all" ? memories : memories.filter((m) => m.importance === filter);
  const companionById = (id: string) => companions.find((c) => c.id === id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 animate-fade-up">
      <div className="flex items-center justify-between mb-1 flex-wrap gap-3">
        <div>
          <SectionTitle className="mb-1">Shared memories</SectionTitle>
          <p className="text-foreground-muted">
            Everything she remembers about you — the things you've told her, the moments you've shared.
          </p>
        </div>
        <button onClick={() => setShowAdd((v) => !v)} className="btn-primary !py-2.5 !px-4 !text-sm">
          {showAdd ? <X className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
          {showAdd ? "Close" : "Add memory"}
        </button>
      </div>

      {/* Add-memory form */}
      {showAdd && (
        <div className="glass-card p-5 mt-5 animate-fade-in">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-400" aria-hidden="true" />
            Add a memory
          </h3>
          <div className="flex flex-col gap-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="addCompanion" className="block text-sm font-medium mb-1.5">Which companion remembers this?</label>
                <select
                  id="addCompanion"
                  className="input-base"
                  value={addCompanionId}
                  onChange={(e) => setAddCompanionId(e.target.value)}
                >
                  <option value="">Choose companion…</option>
                  {companions.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="addImportance" className="block text-sm font-medium mb-1.5">How much does it matter?</label>
                <select
                  id="addImportance"
                  className="input-base"
                  value={addImportance}
                  onChange={(e) => setAddImportance(e.target.value as MemoryEntry["importance"])}
                >
                  <option value="low">Fleeting</option>
                  <option value="medium">Noted</option>
                  <option value="high">Important</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="addContent" className="block text-sm font-medium mb-1.5">What should she remember?</label>
              <textarea
                id="addContent"
                className="input-base resize-none"
                rows={2}
                value={addContent}
                onChange={(e) => setAddContent(e.target.value)}
                placeholder="e.g. I'm afraid of flying, but I love road trips."
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowAdd(false)} className="btn-ghost !py-2 !px-4 !text-sm">Cancel</button>
              <button
                onClick={saveAdd}
                disabled={addContent.trim().length < 3 || !addCompanionId}
                className="btn-primary !py-2 !px-4 !text-sm disabled:opacity-40"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                Save memory
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 mb-6 mt-5 flex-wrap">
        <Chip active={filter === "all"} onClick={() => setFilter("all")}>
          All
        </Chip>
        <Chip active={filter === "high"} onClick={() => setFilter("high")}>
          <Heart className="w-3 h-3 text-pink-400" aria-hidden="true" />
          Important
        </Chip>
        <Chip active={filter === "medium"} onClick={() => setFilter("medium")}>
          Noted
        </Chip>
        <Chip active={filter === "low"} onClick={() => setFilter("low")}>
          Fleeting
        </Chip>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Filter className="w-7 h-7" />}
          title="No memories yet"
          subtitle="Talk to your companion and share things about yourself — she'll remember what matters."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((mem) => {
            const companion = companionById(mem.companionId);
            const meta = IMPORTANCE_META[mem.importance];
            const isEditing = editingId === mem.id;
            return (
              <div key={mem.id} className="group glass-card p-4 flex items-start gap-4 animate-fade-up">
                {companion ? (
                  <CompanionAvatar companion={companion} size={52} />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-foreground-muted" aria-hidden="true">
                    <Heart className="w-5 h-5" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium">{companion?.name ?? "Companion"}</p>
                    {isEditing ? (
                      <select
                        className="input-base !py-0.5 !px-2 !text-[11px] !min-h-0 !rounded-full !w-auto"
                        value={editImportance}
                        onChange={(e) => setEditImportance(e.target.value as MemoryEntry["importance"])}
                        aria-label="Importance"
                      >
                        <option value="low">Fleeting</option>
                        <option value="medium">Noted</option>
                        <option value="high">Important</option>
                      </select>
                    ) : (
                      <span className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${meta.cls}`}>
                        {meta.label}
                      </span>
                    )}
                  </div>
                  {isEditing ? (
                    <textarea
                      className="input-base resize-none !py-2 !text-sm"
                      rows={2}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      aria-label="Memory content"
                    />
                  ) : (
                    <p className="text-sm text-foreground leading-relaxed">{mem.content}</p>
                  )}
                  <p className="text-xs text-foreground-muted mt-1">{formatDate(mem.createdAt)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {isEditing ? (
                    <>
                      <button
                        onClick={saveEdit}
                        className="btn-ghost !p-2"
                        aria-label="Save memory"
                      >
                        <Check className="w-4 h-4 text-emerald-400" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="btn-ghost !p-2"
                        aria-label="Cancel editing"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => startEdit(mem)}
                      className="btn-ghost !p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Edit memory"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => remove(mem.id)}
                    className="btn-ghost !p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Delete memory"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}