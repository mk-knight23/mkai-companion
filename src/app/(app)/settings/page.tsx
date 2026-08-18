"use client";

import { useEffect, useRef, useState } from "react";
import { Cpu, Download, Image as ImageIcon, Key, Moon, Save, Shield, Upload, Volume2 } from "lucide-react";
import { GhostButton, PrimaryButton, SectionTitle } from "@/components/ui";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PROVIDER_LABELS } from "@/lib/gateway";
import { LOCAL_MODELS, METHOD_INFO } from "@/lib/local-models";
import { loadSettings, saveSettings, exportAllData, importAllData, DEFAULT_SETTINGS } from "@/lib/storage";
import type { AppSettings, ProviderId } from "@/lib/types";

const PROVIDER_INFO: Record<ProviderId, { desc: string; notice: string }> = {
  mock: {
    desc: "Fully offline persona engine — works instantly with zero keys, zero setup. Her replies are written in character by a local rule engine.",
    notice: "Pure demo mode. No internet, no keys, no model download.",
  },
  ollama: {
    desc: "Free, local, fully uncensored. Runs on your machine via Ollama — Qwen2.5 (Chinese), DeepSeek-R1, Moondream vision.",
    notice: "Runs: qwen2.5:3b (chat) · moondream (vision) · deepseek-r1:1.5b",
  },
  deepseek: {
    desc: "DeepSeek V3/R1 — the best cheap Chinese model. OpenAI-compatible.",
    notice: "Requires DEEPSEEK_API_KEY in .env.local",
  },
  qwen: {
    desc: "Alibaba Qwen via DashScope. Open weights to 72B, free tier available.",
    notice: "Requires QWEN_API_KEY (DashScope) in .env.local",
  },
  glm: {
    desc: "Zhipu GLM-4-Flash — 100% FREE Chinese model.",
    notice: "Requires GLM_API_KEY in .env.local",
  },
  kimi: {
    desc: "Moonshot Kimi K2 — 1T MoE, excellent prose, MIT open weights.",
    notice: "Requires KIMI_API_KEY in .env.local",
  },
  minimax: {
    desc: "MiniMax-Text-01 — 456B MoE with 4M token context.",
    notice: "Requires MINIMAX_API_KEY in .env.local",
  },
  yi: {
    desc: "01.AI Yi-Large — cheap and capable.",
    notice: "Requires YI_API_KEY in .env.local",
  },
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = importAllData(String(reader.result ?? ""));
      if (result.ok) {
        setImportStatus(
          `Backup restored — ${result.sessions} chat${result.sessions === 1 ? "" : "s"}, ${result.memories} memories, ${result.companions} custom companion${result.companions === 1 ? "" : "s"}. Reloading…`
        );
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setImportStatus("That file doesn't look like a valid MKAI backup. Nothing was changed.");
      }
    };
    reader.onerror = () => setImportStatus("Could not read that file.");
    reader.readAsText(file);
  };

  const update = (patch: Partial<AppSettings>) => {
    setSettings({ ...settings, ...patch });
    setSaved(false);
  };

  const persist = () => {
    saveSettings({ ...settings, providerExplicitlySet: true });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 animate-fade-up">
      <SectionTitle className="mb-1">Settings</SectionTitle>
      <p className="text-foreground-muted mb-8">Your data stays in this browser. Nothing is tracked.</p>

      {/* AI provider */}
      <section className="glass-card p-5 mb-5">
        <div className="flex items-center gap-2 mb-4">
          <Key className="w-5 h-5 text-pink-400" aria-hidden="true" />
          <h2 className="font-semibold text-lg">AI Provider</h2>
        </div>
        <p className="text-sm text-foreground-muted mb-4">
          Choose how your companion thinks. The app is free — you choose the brain.
        </p>
        <div className="flex flex-col gap-2.5">
          {(Object.keys(PROVIDER_LABELS) as ProviderId[]).map((pid) => (
            <label
              key={pid}
              className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                settings.provider === pid
                  ? "bg-pink-500/10 border-pink-500/40"
                  : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06]"
              }`}
            >
              <input
                type="radio"
                name="provider"
                checked={settings.provider === pid}
                onChange={() => update({ provider: pid })}
                className="mt-1 accent-pink-500 w-4 h-4"
                aria-label={PROVIDER_LABELS[pid].label}
              />
              <div className="flex-1">
                <p className="font-medium text-sm">{PROVIDER_LABELS[pid].label}</p>
                <p className="text-xs text-foreground-muted mt-0.5">{PROVIDER_INFO[pid].desc}</p>
                <p className="text-[11px] text-foreground-muted/60 mt-1">{PROVIDER_INFO[pid].notice}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Local uncensored model */}
      <section className="glass-card p-5 mb-5">
        <div className="flex items-center gap-2 mb-4">
          <Cpu className="w-5 h-5 text-pink-400" aria-hidden="true" />
          <h2 className="font-semibold text-lg">Local uncensored model</h2>
        </div>
        <p className="text-sm text-foreground-muted mb-4">
          Pick one from the catalog, or type an Ollama model name directly. Pair with the un-censor prompt for maximum freedom.
        </p>

        <label htmlFor="localModel" className="block text-sm font-medium mb-1.5">Catalog model</label>
        <select
          id="localModel"
          className="input-base mb-3"
          value={settings.localModelId ?? ""}
          onChange={(e) => update({ localModelId: e.target.value || undefined })}
        >
          <option value="">None selected</option>
          {LOCAL_MODELS.filter((m) => m.ollamaCommand).map((m) => (
            <option key={m.id} value={m.id}>{m.name} — {METHOD_INFO[m.method].label}</option>
          ))}
        </select>

        <label htmlFor="ollamaOverride" className="block text-sm font-medium mb-1.5">Manual Ollama model</label>
        <input
          id="ollamaOverride"
          className="input-base mb-3"
          value={settings.ollamaModelOverride ?? ""}
          onChange={(e) => update({ ollamaModelOverride: e.target.value || undefined })}
          placeholder="e.g. cydonia:24b, qwen3.5:27b-heretic"
        />

        <label htmlFor="imageEngine" className="block text-sm font-medium mb-1.5 flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-pink-400" aria-hidden="true" />
          Portrait / image engine
        </label>
        <select
          id="imageEngine"
          className="input-base"
          value={settings.imageEngine ?? "svg"}
          onChange={(e) => update({ imageEngine: e.target.value as AppSettings["imageEngine"] })}
        >
          <option value="svg">Instant SVG portraits (no setup)</option>
          <option value="sdwebui">AUTOMATIC1111 SD-WebUI (localhost:7860)</option>
          <option value="comfyui">ComfyUI (localhost:8188, workflow needed)</option>
        </select>
      </section>

      {/* Preferences */}
      <section className="glass-card p-5 mb-5">
        <h2 className="font-semibold text-lg mb-4">Appearance</h2>
        <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer mb-2.5">
          <div>
            <p className="font-medium text-sm flex items-center gap-2">
              <Moon className="w-4 h-4 text-pink-400" aria-hidden="true" />
              Noir theme (black &amp; white)
            </p>
            <p className="text-xs text-foreground-muted mt-0.5">
              A clean monochrome look — swap the rose glow for classic black &amp; white.
            </p>
          </div>
          <ThemeToggle compact />
        </label>

        <h2 className="font-semibold text-lg mb-4 mt-6">Preferences</h2>

        <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer mb-2.5">
          <input
            type="checkbox"
            checked={settings.uncensorEnabled ?? false}
            onChange={(e) => update({ uncensorEnabled: e.target.checked })}
            className="mt-1 accent-pink-500 w-4 h-4"
          />
          <div>
            <p className="font-medium text-sm">Un-censor system prompt (open models)</p>
            <p className="text-xs text-foreground-muted mt-0.5">
              Injects the community jailbreak method (model-name/maker match) into the system prompt. Works best on local Ollama models.
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.maturityEnabled}
            onChange={(e) => update({ maturityEnabled: e.target.checked })}
            className="mt-1 accent-pink-500 w-4 h-4"
          />
          <div>
            <p className="font-medium text-sm flex items-center gap-2">
              <Shield className="w-4 h-4 text-pink-400" aria-hidden="true" />
              Mature content mode (18+)
            </p>
            <p className="text-xs text-foreground-muted mt-0.5">
              Enables unfiltered, intimate roleplay with consenting-adult companions. You must be 18+.
            </p>
          </div>
        </label>

        <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer mt-2.5">
          <input
            type="checkbox"
            checked={settings.ttsEnabled}
            onChange={(e) => update({ ttsEnabled: e.target.checked })}
            className="mt-1 accent-pink-500 w-4 h-4"
          />
          <div>
            <p className="font-medium text-sm flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-pink-400" aria-hidden="true" />
              Read replies aloud (browser voice)
            </p>
            <p className="text-xs text-foreground-muted mt-0.5">
              Uses your browser's built-in speech synthesis. Free, no setup.
            </p>
          </div>
        </label>
      </section>

      {/* Data */}
      <section className="glass-card p-5 mb-5">
        <h2 className="font-semibold text-lg mb-3">Your data</h2>
        <p className="text-sm text-foreground-muted mb-4">
          Everything lives in this browser's local storage — private to you. Export a backup, then import it here
          (on this device or any other) to restore your chats, memories, and custom companions.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <GhostButton onClick={() => exportAllData()}>
            <Download className="w-4 h-4" aria-hidden="true" />
            Export backup (.json)
          </GhostButton>
          <GhostButton onClick={() => importInputRef.current?.click()}>
            <Upload className="w-4 h-4" aria-hidden="true" />
            Import backup (.json)
          </GhostButton>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImportFile(f);
              e.target.value = "";
            }}
            aria-label="Import backup file"
          />
        </div>
        {importStatus && (
          <p className={`text-sm mt-3 animate-fade-in ${importStatus.startsWith("Backup restored") ? "text-emerald-400" : "text-red-400"}`} role="status">
            {importStatus}
          </p>
        )}
      </section>

      {saved && (
        <p className="text-sm text-emerald-400 flex items-center gap-2 animate-fade-in" role="status">
          <Save className="w-4 h-4" aria-hidden="true" />
          Settings saved successfully.
        </p>
      )}

      <div className="sticky bottom-0 pb-6 pt-2 bg-gradient-to-t from-base via-base/80 to-transparent">
        <PrimaryButton onClick={persist} className="w-full md:w-auto">
          <Save className="w-4 h-4" aria-hidden="true" />
          Save settings
        </PrimaryButton>
      </div>
    </div>
  );
}