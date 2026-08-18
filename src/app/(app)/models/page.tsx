"use client";

import { useEffect, useMemo, useState } from "react";
import { Cpu, Download, Plug, Server, Zap } from "lucide-react";
import { Chip, SectionTitle } from "@/components/ui";
import { LOCAL_MODELS, METHOD_INFO, METHOD_ORDER, getModelsForVram, fitLabel } from "@/lib/local-models";
import { loadSettings, saveSettings } from "@/lib/storage";
import type { AbliterationMethod } from "@/lib/local-models";

type ApiResponse = {
  ollamaOnline: boolean;
  error: string | null;
  installed: string[];
  models: Array<Record<string, unknown> & { id: string; installed: boolean }>;
};

const QUALITY_KEY: Array<{ key: keyof (typeof LOCAL_MODELS)[number]["quality"]; label: string; }> = [
  { key: "noRefusals", label: "No Refusals" },
  { key: "writing", label: "Writing" },
  { key: "nsfw", label: "NSFW" },
  { key: "intelligence", label: "Intelligence" },
];

export default function ModelsPage() {
  const [methodFilter, setMethodFilter] = useState<AbliterationMethod | "all">("all");
  const [vram, setVram] = useState<number>(() => {
    const s = loadSettings();
    return s.vramGb ?? 8;
  });
  const [ollamaOnline, setOllamaOnline] = useState<boolean | null>(null);
  const [installedMap, setInstalledMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/ollama-models")
      .then((r) => r.json())
      .then((data: ApiResponse) => {
        setOllamaOnline(data.ollamaOnline);
        const map: Record<string, boolean> = {};
        data.models.forEach((m) => (map[m.id] = m.installed));
        setInstalledMap(map);
      })
      .catch(() => setOllamaOnline(false));
  }, []);

  const visible = useMemo(() => {
    const list = getModelsForVram(vram).filter((m) => methodFilter === "all" || m.method === methodFilter);
    return [...list].sort((a, b) => {
      const fit = fitLabel(vram, a).localeCompare(fitLabel(vram, b));
      if (fit !== 0) return fit;
      return b.quality.writing - a.quality.writing;
    });
  }, [vram, methodFilter]);

  const selectModel = (id: string) => {
    const settings = loadSettings();
    saveSettings({ ...settings, provider: "ollama", localModelId: id });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 animate-fade-up">
      <SectionTitle className="mb-1">Local model hub</SectionTitle>
      <p className="text-foreground-muted mb-4">
        The best open-source & uncensored models, ranked from research across r/LocalLLaMA & r/comfyui.
        Pull one with Ollama, select it here, and your companion comes alive — free and unrestricted.
      </p>

      {/* Ollama status */}
      <div className={`glass-card p-4 mb-5 flex items-center gap-3 ${ollamaOnline === false ? "border-amber-500/30" : ""}`}>
        {ollamaOnline === null ? (
          <Cpu className="w-5 h-5 text-foreground-muted animate-pulse-soft" aria-hidden="true" />
        ) : ollamaOnline ? (
          <Plug className="w-5 h-5 text-emerald-400" aria-hidden="true" />
        ) : (
          <Server className="w-5 h-5 text-amber-400" aria-hidden="true" />
        )}
        <div className="flex-1">
          <p className="text-sm font-medium">
            {ollamaOnline === null ? "Checking local Ollama…" : ollamaOnline ? "Ollama is running — models are ready to use." : "Ollama isn't running locally"}
          </p>
          <p className="text-xs text-foreground-muted">
            {ollamaOnline
              ? "Select a model below and hit “Use with companion”."
              : "Install once: curl -fsSL https://ollama.com/install.sh | sh, then start with: ollama serve"}
          </p>
        </div>
      </div>

      {/* VRAM slider */}
      <div className="glass-card p-5 mb-5">
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="vram" className="text-sm font-medium flex items-center gap-2">
            <Cpu className="w-4 h-4 text-pink-400" aria-hidden="true" />
            Your GPU VRAM
          </label>
          <span className="text-sm text-foreground-muted tabular-nums">{vram} GB</span>
        </div>
        <input
          id="vram"
          type="range"
          min={4}
          max={48}
          step={2}
          value={vram}
          onChange={(e) => {
            const v = Number(e.target.value);
            setVram(v);
            const s = loadSettings();
            saveSettings({ ...s, vramGb: v });
          }}
          className="w-full accent-pink-500 h-2"
        />
        <div className="flex justify-between text-[11px] text-foreground-muted/60 mt-1">
          <span>4 GB (laptop)</span>
          <span>8-12 GB (4060/3060)</span>
          <span>16-24 GB (4080/4090)</span>
          <span>48+ GB (workstation)</span>
        </div>
      </div>

      {/* Method legend */}
      <div className="flex flex-wrap gap-2 mb-6 items-center">
        <Chip active={methodFilter === "all"} onClick={() => setMethodFilter("all")}>
          All methods
        </Chip>
        {METHOD_ORDER.map((m) => (
          <Chip key={m} active={methodFilter === m} onClick={() => setMethodFilter(methodFilter === m ? "all" : m)}>
            <span className={`w-2 h-2 rounded-full ${METHOD_INFO[m].color.split(" ")[0]} bg-current`} aria-hidden="true" />
            {METHOD_INFO[m].label}
          </Chip>
        ))}
      </div>

      {/* Model grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((model) => {
          const fit = fitLabel(vram, model);
          const installed = installedMap[model.id];
          return (
            <div key={model.id} className="glass-card p-5 flex flex-col gap-3 hover:bg-white/[0.07] transition-all duration-300">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{model.name}</h3>
                  <p className="text-xs text-foreground-muted mt-0.5">{model.methodNote}</p>
                </div>
                <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${METHOD_INFO[model.method].color}`}>
                  {METHOD_INFO[model.method].label}
                </span>
              </div>

              {/* Quality bars (UGI-style) */}
              <div className="flex flex-col gap-1.5 mt-1">
                {QUALITY_KEY.map((q) => (
                  <div key={q.key} className="flex items-center gap-2">
                    <span className="text-[11px] text-foreground-muted w-20 shrink-0">{q.label}</span>
                    <div className="trait-bar flex-1">
                      <div
                        className="trait-fill"
                        style={{ width: `${(model.quality[q.key] / 5) * 100}%` }}
                        aria-label={`${q.label}: ${model.quality[q.key]}/5`}
                      />
                    </div>
                    <span className="text-[11px] text-foreground-muted w-6 text-right tabular-nums">{model.quality[q.key]}/5</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs text-foreground-muted flex-wrap">
                <span>💾 {model.vramMinGb}–{model.vramIdealGb} GB</span>
                <span aria-hidden="true">•</span>
                <span>🌀 {model.contextK}k ctx</span>
                <span aria-hidden="true">•</span>
                <span className={fit === "perfect" ? "text-emerald-400" : fit === "ok" ? "text-amber-400" : "text-red-400"}>
                  {fit === "perfect" ? "Perfect fit" : fit === "ok" ? "Runs OK" : "Tight"}
                </span>
              </div>

              <p className="text-xs text-foreground-muted leading-relaxed flex-1">{model.notes}</p>

              <div className="flex items-center gap-2 pt-1 border-t border-white/5">
                {model.ollamaCommand ? (
                  <button
                    onClick={() => selectModel(model.id)}
                    className="btn-primary !py-2 !px-3 !text-xs flex-1"
                    aria-label={`Use ${model.name} with your companion`}
                  >
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    {installed ? "Use now" : "Select"}
                  </button>
                ) : (
                  <span className="text-[11px] text-foreground-muted flex-1">HuggingFace only</span>
                )}
                {model.hfRepo && (
                  <a
                    href={`https://huggingface.co/${model.hfRepo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost !py-2 !px-2.5 !text-xs"
                    aria-label={`Open ${model.name} on HuggingFace`}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {visible.length === 0 && (
        <div className="glass-card p-10 text-center text-foreground-muted">
          <p className="text-lg font-medium mb-1">No models fit this filter</p>
          <p className="text-sm">Try lowering your VRAM or clearing the method filter.</p>
        </div>
      )}
    </div>
  );
}