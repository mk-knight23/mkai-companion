import { NextResponse } from "next/server";
import { generateChatReply } from "@/lib/gateway";
import { getCompanion } from "@/lib/personas";
import type { AppSettings, ChatMessage, Companion, MemoryEntry } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      companionId: string;
      companion?: Companion;
      messages: ChatMessage[];
      userMessage: string;
      settings: AppSettings;
      scenarioPrompt?: string;
      memories?: MemoryEntry[];
      regenerate?: boolean;
      seedBias?: number;
    };

    const companion = body.companion ?? getCompanion(body.companionId);
    if (!companion) {
      return NextResponse.json({ error: "Companion not found" }, { status: 404 });
    }

    const result = await generateChatReply({
      companion,
      messages: body.messages,
      userMessage: body.userMessage,
      settings: body.settings,
      scenarioPrompt: body.scenarioPrompt,
      memories: body.memories,
      regenerate: body.regenerate,
      seedBias: body.seedBias,
    });

    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[api/chat]", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
