"use client";

import { use, useEffect, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { ChatWindow } from "@/components/ChatWindow";
import { getCompanion } from "@/lib/personas";
import { getSession, loadCustomCompanions, loadSessions } from "@/lib/storage";
import type { ChatSession } from "@/lib/types";

export default function ChatSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [session, setSession] = useState<ChatSession | null | undefined>(undefined); // undefined = loading

  useEffect(() => {
    const existing = getSession(id);
    if (existing) {
      setSession(existing);
    } else {
      // Might not be persisted yet (new session flow); try loading
      const all = loadSessions();
      const found = all.find((s) => s.id === id);
      setSession(found ?? null);
    }
  }, [id]);

  if (session === undefined) {
    return (
      <div className="flex items-center justify-center h-[calc(100dvh-100px)]">
        <Loader2 className="w-6 h-6 animate-spin text-pink-400" aria-label="Loading" />
      </div>
    );
  }

  if (session === null) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100dvh-100px)] gap-4 px-4 text-center">
        <p className="text-foreground-muted">This conversation doesn't exist anymore.</p>
        <button onClick={() => router.push("/chats")} className="btn-primary">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to chats
        </button>
      </div>
    );
  }

  const companion =
    getCompanion(session.companionId) ?? loadCustomCompanions().find((c) => c.id === session.companionId);
  if (!companion) {
    notFound();
  }

  return (
    <ChatWindow
      session={session}
      companion={companion}
      onUpdateSession={(updated) => setSession(updated)}
    />
  );
}