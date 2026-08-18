"use client";

import { Suspense, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getCompanion } from "@/lib/personas";
import { createSession, loadCustomCompanions } from "@/lib/storage";

function NewChatFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const created = useRef(false);

  useEffect(() => {
    if (created.current) return;
    created.current = true;

    const companionId = searchParams.get("companion");
    const scenarioId = searchParams.get("scenario");
    const builtIn = getCompanion(companionId ?? "");
    const custom = loadCustomCompanions().find((c) => c.id === companionId);
    const companion = builtIn ?? custom;

    if (!companion && companionId) {
      router.replace("/companions");
      return;
    }

    const session = createSession(companionId ?? "svetlana", scenarioId ?? undefined);
    // Persist immediately so /chat/[id] can find it
    import("@/lib/storage").then(({ upsertSession }) => {
      upsertSession(session);
      router.replace(`/chat/${session.id}`);
    });
  }, [router, searchParams]);

  return (
    <div className="flex items-center justify-center h-[calc(100dvh-100px)]">
      <div className="text-center">
        <div className="flex items-center justify-center gap-1.5 mb-4">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
        <p className="text-sm text-foreground-muted animate-pulse-soft">Setting the mood…</p>
      </div>
    </div>
  );
}

export default function NewChatPage() {
  // useSearchParams requires a Suspense boundary or the static build bails out.
  return (
    <Suspense fallback={null}>
      <NewChatFlow />
    </Suspense>
  );
}