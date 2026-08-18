"use client";

import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import type { Companion } from "@/lib/types";
import { CompanionAvatar } from "./Avatar";

export function CompanionCard({ companion }: { companion: Companion }) {
  const topTraits = Object.entries(companion.traits)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return (
    <Link
      href={`/companions/${companion.id}`}
      className="group glass-card p-5 flex flex-col gap-4 transition-all duration-300 hover:bg-white/[0.08] hover:-translate-y-0.5 hover:shadow-glow"
    >
      <div className="flex items-start gap-5">
        <CompanionAvatar companion={companion} size={96} className="group-hover:scale-105 transition-transform duration-300" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-2xl font-semibold truncate">{companion.name}</h3>
            {companion.isFeatured && (
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30">
                Featured
              </span>
            )}
          </div>
          <p className="text-base text-foreground-muted mt-1 leading-snug">{companion.tagline}</p>
          <div className="flex items-center gap-3 mt-2 text-sm text-foreground-muted">
            <span>{companion.age} yrs</span>
            <span aria-hidden="true">•</span>
            <span>{companion.location}</span>
            <span aria-hidden="true">•</span>
            <span>{companion.occupation}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {topTraits.map(([trait, value]) => (
          <span
            key={trait}
            className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-foreground-muted"
          >
            {trait} {value}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <div className="flex items-center gap-1.5 text-emerald-400 text-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-soft" aria-hidden="true" />
          Online now
        </div>
        <div className="flex items-center gap-3 text-foreground-muted">
          <span className="flex items-center gap-1 text-sm">
            <Heart className="w-4 h-4 text-pink-400" aria-hidden="true" />
            {companion.relationshipLevel}
          </span>
          <span className="flex items-center gap-1 text-sm">
            <MessageCircle className="w-4 h-4 text-violet-400" aria-hidden="true" />
            Chat
          </span>
        </div>
      </div>
    </Link>
  );
}