"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { CompanionCard } from "@/components/CompanionCard";
import { Chip, SectionTitle } from "@/components/ui";
import { getAllCompanions } from "@/lib/storage";
import type { Companion } from "@/lib/types";

/** Map a companion's tags to a gallery category (Realistic / Anime / Sweet / Bold). */
function categoryFor(c: Companion): string {
  const t = c.tags.join(" ");
  if (/\banime\b|\bfantasy\b|\bgamer\b|\bmagical\b/.test(t)) return "Anime";
  if (/\bfiery\b|\bmysterious\b|\bdominant\b|\bnightlife\b|\bsassy\b|\bwild\b|\bteasing\b/.test(t)) return "Bold";
  if (/\bgentle\b|\bpoetic\b|\baffectionate\b|\bwarm\b|\bkind\b|\bmindful\b|\bdreamer\b/.test(t)) return "Sweet";
  return "Realistic";
}

const CATEGORIES = ["All", "Realistic", "Sweet", "Bold", "Anime"] as const;

export default function CompanionsPage() {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [allCompanions, setAllCompanions] = useState<ReturnType<typeof getAllCompanions>>([]);

  useEffect(() => {
    setAllCompanions(getAllCompanions());
  }, []);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    allCompanions.forEach((c) => c.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [allCompanions]);

  const filtered = useMemo(() => {
    return allCompanions.filter((c) => {
      const matchesCategory = category === "All" || categoryFor(c) === category;
      const matchesQuery =
        !query ||
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.tagline.toLowerCase().includes(query.toLowerCase()) ||
        c.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()));
      const matchesTag = !activeTag || c.tags.includes(activeTag);
      return matchesCategory && matchesQuery && matchesTag;
    });
  }, [query, activeTag, allCompanions, category]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 animate-fade-up">
      <SectionTitle className="mb-1">Meet the companions</SectionTitle>
      <p className="text-foreground-muted mb-6">
        {allCompanions.length} unique personalities, each with their own story, voice, and heart.
      </p>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`chip ${category === c ? "chip-active" : ""}`}
            aria-pressed={category === c}
          >
            {c === "All" && <Sparkles className="w-3 h-3 text-pink-400" aria-hidden="true" />}
            {c}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, vibe, or talent…"
          className="input-base !pl-11"
          aria-label="Search companions"
        />
      </div>

      {/* Tag filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        <Chip active={activeTag === null} onClick={() => setActiveTag(null)}>
          All
        </Chip>
        {allTags.map((tag) => (
          <Chip key={tag} active={activeTag === tag} onClick={() => setActiveTag(activeTag === tag ? null : tag)}>
            {tag}
          </Chip>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card p-12 text-center text-foreground-muted">
          <p className="text-lg font-medium mb-1">No companions found</p>
          <p className="text-sm">Try a different search or clear your filters.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <CompanionCard key={c.id} companion={c} />
          ))}
        </div>
      )}
    </div>
  );
}