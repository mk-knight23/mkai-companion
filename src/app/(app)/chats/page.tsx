"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, Heart, MessageCircle, Plus, Trash2 } from "lucide-react";
import { CompanionAvatar } from "@/components/Avatar";
import { EmptyState, SectionTitle } from "@/components/ui";
import { loadSessions, deleteSession, getAllCompanions } from "@/lib/storage";
import type { ChatSession, Companion } from "@/lib/types";

export default function ChatsPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [companions, setCompanions] = useState<Companion[]>([]);

  useEffect(() => {
    setSessions(
      loadSessions().sort((a, b) => b.updatedAt - a.updatedAt)
    );
    setCompanions(getAllCompanions());
  }, []);

  function formatTime(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const isToday =
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (isToday) return time;
  return `${d.toLocaleDateString([], { month: "short", day: "numeric" })}, ${time}`;
}

const remove = (id: string) => {
    deleteSession(id);
    setSessions(loadSessions().sort((a, b) => b.updatedAt - a.updatedAt));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 animate-fade-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <SectionTitle className="mb-1">Your conversations</SectionTitle>
          <p className="text-foreground-muted">Pick up where you left off.</p>
        </div>
        <Link href="/companions" className="btn-primary">
          <Plus className="w-4 h-4" aria-hidden="true" />
          New chat
        </Link>
      </div>

      {sessions.length === 0 ? (
        <EmptyState
          icon={<MessageCircle className="w-7 h-7" />}
          title="No conversations yet"
          subtitle="Meet someone from the companion gallery and start your first chat — she's waiting."
          action={
            <Link href="/companions" className="btn-primary">
              <Compass className="w-4 h-4" aria-hidden="true" />
              Browse companions
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {sessions.map((s) => {
            const companion = companions.find((c) => c.id === s.companionId);
            const lastMsg = s.messages[s.messages.length - 1];
            if (!companion) {
              // Orphan session (companion no longer exists) — still deletable.
              return (
                <div key={s.id} className="group glass-card p-4 flex items-center gap-4 hover:bg-white/[0.08] transition-all duration-300 opacity-70">
                  <div className="w-[60px] h-[60px] rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-foreground-muted" aria-hidden="true">
                    <Heart className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">Old conversation</p>
                    <p className="text-sm text-foreground-muted truncate mt-0.5">
                      {lastMsg ? (lastMsg.role === "user" ? "You: " : "") + lastMsg.content : "No messages"}
                    </p>
                  </div>
                  <span className="text-xs text-foreground-muted shrink-0">{formatTime(s.updatedAt)}</span>
                  <button
                    onClick={() => remove(s.id)}
                    className="btn-ghost !p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Delete this old conversation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            }
            return (
              <div key={s.id} className="group glass-card p-4 flex items-center gap-4 hover:bg-white/[0.08] transition-all duration-300">
                <Link href={`/chat/${s.id}`} className="flex items-center gap-4 flex-1 min-w-0">
                  <CompanionAvatar companion={companion} size={60} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold truncate">{companion.name}</p>
                      {s.scenario && (
                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                          Roleplay
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-foreground-muted truncate mt-0.5">
                      {lastMsg ? (lastMsg.role === "user" ? "You: " : "") + lastMsg.content : "Say hi…"}
                    </p>
                  </div>
                  <span className="text-xs text-foreground-muted shrink-0">
                    {formatTime(s.updatedAt)}
                  </span>
                </Link>
                <button
                  onClick={() => remove(s.id)}
                  className="btn-ghost !p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label={`Delete conversation with ${companion.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}