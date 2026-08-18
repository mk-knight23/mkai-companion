"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Brain, Github, Heart, Lock, MessageCircle, Sparkles, Video, Volume2, Wand2 } from "lucide-react";
import { CompanionCard } from "@/components/CompanionCard";
import { getFeaturedCompanions } from "@/lib/personas";

const FEATURES = [
  {
    icon: Brain,
    title: "Real Memory",
    desc: "She remembers what you tell her — your name, your favorite things, your inside jokes. The more you talk, the more real she becomes.",
  },
  {
    icon: MessageCircle,
    title: "Lifelike Chat",
    desc: "iMessage-style conversations with typing indicators, reactions, and personalities that evolve with your relationship.",
  },
  {
    icon: Volume2,
    title: "Voice Messages",
    desc: "Hear her say your name with built-in browser TTS. Free, instant, no setup.",
  },
  {
    icon: Heart,
    title: "Deep Relationships",
    desc: "Relationship levels, moods, and scenarios that grow from first hello to full devotion.",
  },
  {
    icon: Lock,
    title: "Private by Design",
    desc: "Everything stays in your browser. Export or delete your data anytime. No accounts, no tracking.",
  },
  {
    icon: Github,
    title: "100% Open Source",
    desc: "No paywalls, no subscriptions, no credits. Bring your own model key or run free with local Ollama.",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<ReturnType<typeof getFeaturedCompanions>>([]);

  useEffect(() => {
    setFeatured(getFeaturedCompanions());
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Hero */}
      <section className="relative text-center py-10 md:py-16 animate-fade-up">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-foreground-muted mb-6">
          <Sparkles className="w-3.5 h-3.5 text-pink-400" aria-hidden="true" />
          Free forever · Open source · No paywalls
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-tight max-w-4xl mx-auto">
          An AI companion that
          <span className="text-gradient-primary"> actually remembers</span> you.
        </h1>

        <p className="text-foreground-muted text-lg md:text-xl max-w-2xl mx-auto mt-6 leading-relaxed">
          Meet MKAI Companion — a free, open-source AI girlfriend app inspired by the best features of every
          competitor. Long-term memory, uncensored roleplay, voice, scenarios, and full persona creation.
          Works instantly with zero setup.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
          <Link href="/companions" className="btn-primary">
            Meet someone special
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link href="/builder" className="btn-ghost">
            <Wand2 className="w-4 h-4" aria-hidden="true" />
            Create your own
          </Link>
        </div>
      </section>

      {/* Featured companions */}
      <section className="mt-10 md:mt-14">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">Featured companions</h2>
          <Link href="/companions" className="text-sm text-pink-400 hover:text-pink-300 flex items-center gap-1 transition-colors">
            View all <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featured.slice(0, 6).map((c) => (
            <CompanionCard key={c.id} companion={c} />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mt-14 md:mt-20">
        <h2 className="text-2xl md:text-3xl font-display font-bold text-center tracking-tight mb-8">
          Everything the paid apps do.<br className="sm:hidden" /> <span className="text-gradient-primary">Free.</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass-card p-5 flex flex-col gap-3 animate-fade-up">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-pink-500/20 to-violet-600/20 border border-white/10 flex items-center justify-center">
                <f.icon className="w-5 h-5 text-pink-400" aria-hidden="true" />
              </div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-foreground-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA banner */}
      <section className="mt-14 md:mt-20 glass-card p-8 md:p-12 text-center animate-fade-up">
        <h2 className="font-display text-2xl md:text-3xl font-bold mb-3">
          She's waiting to meet you.
        </h2>
        <p className="text-foreground-muted max-w-xl mx-auto mb-6">
          No sign-up. No credit card. No paywall. Just open the app and start talking.
        </p>
        <Link href="/companions" className="btn-primary">
          <Video className="w-4 h-4" aria-hidden="true" />
          Start chatting free
        </Link>
      </section>
    </div>
  );
}