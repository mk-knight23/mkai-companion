"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Clapperboard, Copy, Download, Film, Heart, Image as ImageIcon, Loader2, Mic, Phone, PhoneOff, RefreshCw, Send, Sparkles, Trash2, Upload, Volume2, VolumeX } from "lucide-react";
import type { ChatMessage, ChatSession, Companion } from "@/lib/types";
import { CompanionAvatar } from "./Avatar";
import { loadSettings, upsertSession, findScenario } from "@/lib/storage";
import { addMemory, extractMemories, getMemoriesFor, seedDefaultsIfEmpty } from "@/lib/memory";

// Deterministic mock image generator — rich SVG portrait (face, hair, shoulders,
// styled outfit + gradient backdrop). Used only as an instant fallback while the
// real ComfyUI stack is warming up or unavailable.
function generatePortrait(companion: Companion, prompt: string): string {
  const [g1, g2, g3] = companion.style.gradient;
  const hairColor = companion.style.avatarHairColor ?? "#1f2937";
  const skin = "#F1C27D";
  const seed = [...companion.id].reduce((h, c) => (Math.imul(31, h) + c.charCodeAt(0)) | 0, 1);
  const hairVariant = companion.style.avatarHair ?? ["wave", "straight", "bun", "pony"][Math.abs(seed) % 4];
  const outfit = companion.style.avatarOutfit ?? ["sweater", "dress", "blazer", "hoodie"][Math.abs(seed >> 3) % 4];

  const hairPath =
    hairVariant === "wave"
      ? '<path d="M156 120c-42 0-76 34-76 76v20c0 8 5 14 12 14s12-6 12-14v-20c0-28 23-51 52-51s52 23 52 51v20c0 8 5 14 12 14s12-6 12-14v-20c0-42-34-76-76-76z" fill="' + hairColor + '"/>'
      : hairVariant === "bun"
        ? '<circle cx="256" cy="92" r="30" fill="' + hairColor + '"/><path d="M166 120c-42 0-76 34-76 76v20c0 8 5 14 12 14s12-6 12-14v-20c0-28 23-51 52-51s52 23 52 51v20c0 8 5 14 12 14s12-6 12-14v-20c0-42-34-76-76-76z" fill="' + hairColor + '"/>'
        : hairVariant === "pony"
          ? '<path d="M166 120c-42 0-76 34-76 76v20c0 8 5 14 12 14s12-6 12-14v-20c0-28 23-51 52-51s52 23 52 51v20c0 8 5 14 12 14s12-6 12-14v-20c0-42-34-76-76-76z" fill="' + hairColor + '"/><path d="M296 96c14 34 20 70 26 110l-40 96c-4 10-15 14-24 9-9-5-12-16-8-26l36-88c-4-24-12-34 10-101z" fill="' + hairColor + '"/>'
          : '<path d="M166 120c-42 0-76 34-76 76v20c0 8 5 14 12 14s12-6 12-14v-20h104v-30c0-42-24-60-52-60z" fill="' + hairColor + '"/>';

  const outfitColor =
    outfit === "sweater" ? "#EC4899" : outfit === "dress" ? "#8B5CF6" : outfit === "blazer" ? "#64748B" : "#F59E0B";
  const outfitPath =
    outfit === "dress"
      ? '<path d="M150 440c0-74 48-122 106-122s106 48 106 122v72H150z" fill="' + outfitColor + '"/><path d="M206 322l50 44 50-44v46l-50 44-50-44z" fill="rgba(0,0,0,0.25)"/>'
      : '<path d="M150 440c0-70 48-116 106-116s106 46 106 116v72H150z" fill="' + outfitColor + '"/><path d="M206 324c0-24 10-40 50-40s50 16 50 40v16l-50-10-50 10z" fill="rgba(255,255,255,0.15)"/>';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="640" viewBox="0 0 512 640">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${g1}" />
      <stop offset="50%" stop-color="${g2}" />
      <stop offset="100%" stop-color="${g3}" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.35)" />
      <stop offset="100%" stop-color="rgba(255,255,255,0)" />
    </radialGradient>
  </defs>
  <rect width="512" height="640" fill="url(#bg)" />
  <rect width="512" height="640" fill="url(#glow)" />
  <circle cx="256" cy="120" r="160" fill="rgba(255,255,255,0.08)" />
  ${hairPath}
  <path d="M150 440c0-70 48-116 106-116s106 46 106 116v200H150z" fill="url(#bg)" opacity="0"/>
  ${outfitPath}
  <rect x="222" y="300" width="68" height="56" rx="18" fill="${skin}" />
  <circle cx="256" cy="268" r="86" fill="${skin}" />
  <ellipse cx="256" cy="404" rx="70" ry="14" fill="rgba(0,0,0,0.18)" />
  <circle cx="224" cy="268" r="9" fill="#1F2937" />
  <circle cx="288" cy="268" r="9" fill="#1F2937" />
  <circle cx="227" cy="264" r="3.2" fill="#fff" />
  <circle cx="291" cy="264" r="3.2" fill="#fff" />
  <path d="M198 244q26-12 52 0" stroke="#1F2937" stroke-width="5" fill="none" stroke-linecap="round" />
  <path d="M262 244q26-12 52 0" stroke="#1F2937" stroke-width="5" fill="none" stroke-linecap="round" />
  <path d="M210 292l-22-6" stroke="#1F2937" stroke-width="4" fill="none" stroke-linecap="round" />
  <path d="M302 292l22-6" stroke="#1F2937" stroke-width="4" fill="none" stroke-linecap="round" />
  <path d="M228 316q28 22 56 0" stroke="#D0886A" stroke-width="7" fill="none" stroke-linecap="round" />
  <path d="M236 320q20 12 40 0" stroke="#B06A50" stroke-width="4" fill="none" stroke-linecap="round" />
  <path d="M228 306q8 6 16 0M284 306q8 6 16 0" stroke="#B06A50" stroke-width="3" fill="none" stroke-linecap="round" />
  <path d="M248 336q8 4 16 0" stroke="#B06A50" stroke-width="3" fill="none" stroke-linecap="round" />
  <text x="256" y="588" text-anchor="middle" font-family="Georgia, serif" font-size="34" fill="rgba(255,255,255,0.75)">${companion.style.vibeEmoji}</text>
</svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.readAsDataURL(file);
  });
}

function formatCallTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Save a data-URL (image/video) as a real file download. */
function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Extract N JPEG frames from a video file using a hidden <video> + canvas. No ffmpeg needed. */
function captureVideoFrames(url: string, count = 5): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = url;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const frames: string[] = [];
    let i = 0;
    const grab = () => {
      if (i >= count || !ctx) {
        resolve(frames);
        return;
      }
      const t = ((video.duration || 1) / count) * (i + 0.5);
      video.currentTime = Math.max(0, Math.min(t, (video.duration || 1) - 0.1));
      video.onseeked = () => {
        try {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          frames.push(canvas.toDataURL("image/jpeg", 0.6));
        } catch {
          /* frame may be unreadable; skip */
        }
        i++;
        grab();
      };
    };
    video.onloadedmetadata = () => {
      canvas.width = 384;
      canvas.height = 216;
      grab();
    };
    video.onerror = () => reject(new Error("Could not load the video for frame extraction."));
    setTimeout(() => reject(new Error("Timed out extracting video frames.")), 30_000);
  });
}

/** Ken Burns animation of still images → recorded to a real video blob (MediaRecorder). */
async function animateImagesToVideo(
  imageUrls: string[],
  secondsPerImage = 2
): Promise<string | null> {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const stream = (canvas as HTMLCanvasElement & { captureStream?: (fps?: number) => MediaStream }).captureStream?.(15);
    if (!stream || typeof MediaRecorder === "undefined") return null;
    const mime = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) || "";
    if (!mime) return null;
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2_000_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    const done = new Promise<Blob>((resolve) => {
      rec.onstop = () => resolve(new Blob(chunks, { type: mime }));
    });

    const imgs: HTMLImageElement[] = [];
    for (const url of imageUrls) {
      const img = new Image();
      img.src = url;
      await new Promise<void>((resolveImg) => {
        img.onload = () => resolveImg();
        img.onerror = () => resolveImg();
      });
      imgs.push(img);
    }
    if (imgs.length === 0) return null;

    const fps = 15;
    const framesPerImage = fps * secondsPerImage;
    let idx = 0;
    rec.start();
    await new Promise<void>((resolveRender) => {
      const render = () => {
        const imgIdx = Math.min(imgs.length - 1, Math.floor(idx / framesPerImage));
        const img = imgs[imgIdx];
        const local = idx % framesPerImage;
        const zoom = 1 + 0.12 * (local / framesPerImage);
        const w = 512 * zoom;
        const h = 512 * zoom;
        ctx.fillStyle = "#0f0f14";
        ctx.fillRect(0, 0, 512, 512);
        ctx.drawImage(img, (512 - w) / 2, (512 - h) / 2, w, h);
        idx++;
        if (idx >= imgs.length * framesPerImage) {
          rec.stop();
          resolveRender();
          return;
        }
        setTimeout(render, 1000 / fps);
      };
      render();
    });
    const blob = await done;
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export function ChatWindow({
  session,
  companion,
  onUpdateSession,
}: {
  session: ChatSession | null;
  companion: Companion;
  onUpdateSession?: (s: ChatSession) => void;
}) {
  const router = useRouter();
  const [localSession, setLocalSession] = useState<ChatSession | null>(session);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [uploading, setUploading] = useState<"image" | "video" | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [inCall, setInCall] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [levelUp, setLevelUp] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const regenerateCountRef = useRef(0);
  const prevLevelRef = useRef(companion.relationshipLevel);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const activeSession = session ?? localSession;

  useEffect(() => {
    seedDefaultsIfEmpty(companion.id, companion);
  }, [companion]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeSession?.messages.length, isTyping]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Call-mode elapsed timer.
  useEffect(() => {
    if (!inCall) {
      setCallSeconds(0);
      return;
    }
    const id = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [inCall]);

  // Relationship level-up celebrations.
  const relationshipLevel = activeSession?.relationshipLevel ?? companion.relationshipLevel;
  useEffect(() => {
    if (relationshipLevel <= prevLevelRef.current) return;
    const milestones = [25, 50, 75, 100];
    const crossed = milestones.find((m) => relationshipLevel >= m && prevLevelRef.current < m);
    if (crossed) {
      setLevelUp(`💘 ${companion.name} feels closer to you — relationship ${relationshipLevel}/100`);
      const t = setTimeout(() => setLevelUp(null), 3500);
      return () => clearTimeout(t);
    }
  }, [relationshipLevel, companion.name]);
  useEffect(() => {
    prevLevelRef.current = relationshipLevel;
  }, [relationshipLevel]);

  const speak = useCallback(
    (text: string) => {
      if (!("speechSynthesis" in window)) return;
      if (speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
        return;
      }
      const settings = loadSettings();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = companion.voice.pitch;
      utterance.rate = settings.ttsRate;
      utterance.lang = "en-US";
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      setSpeaking(true);
    },
    [companion, speaking]
  );

  const persist = useCallback(
    (updated: ChatSession) => {
      upsertSession(updated);
      onUpdateSession?.(updated);
      setLocalSession(updated);
    },
    [onUpdateSession]
  );

  const sendMessage = useCallback(
    async (
      textOverride?: string,
      media?: { imageUrl?: string; videoUrl?: string; content?: string },
      opts?: { regenerate?: boolean }
    ) => {
      const regenerate = opts?.regenerate ?? false;
      const text = (textOverride ?? input).trim();
      if ((!text && !media && !regenerate) || isTyping || regenerating) return;

      const settings = loadSettings();
      const current = activeSession ?? {
        id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        companionId: companion.id,
        title: (text || media?.content || "Shared media").slice(0, 40) + ((text || "").length > 40 ? "…" : ""),
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        relationshipLevel: companion.relationshipLevel,
      };

      // Regenerate ("swipe"): reuse the last user message and drop the reply
      // we're redoing; the new response replaces it in place.
      const lastUserMsg = [...current.messages].reverse().find((m) => m.role === "user");
      if (regenerate) {
        const lastMsg = current.messages[current.messages.length - 1];
        if (!lastMsg || lastMsg.role !== "companion") return;
        regenerateCountRef.current += 1;
      }
      const droppedMsg = regenerate ? current.messages[current.messages.length - 1] : null;

      const userMsg: ChatMessage | null = regenerate
        ? null
        : {
            id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            role: "user",
            content: text || media?.content || "",
            createdAt: Date.now(),
            imageUrl: media?.imageUrl,
            videoUrl: media?.videoUrl,
            kind: media?.imageUrl ? "image" : media?.videoUrl ? "video" : undefined,
          };

      const updatedWithUser: ChatSession = regenerate
        ? { ...current, messages: current.messages.slice(0, -1), updatedAt: Date.now() }
        : { ...current, messages: [...current.messages, userMsg as ChatMessage], updatedAt: Date.now() };
      persist(updatedWithUser);

      const requestText = regenerate ? (lastUserMsg?.content ?? text) : text;

      if (regenerate) {
        setRegenerating(true);
      } else {
        setInput("");
        setSuggestions([]);
        setIsTyping(true);
        // Extract memories from the user's message
        const extracted = extractMemories(text, companion.id);
        extracted.forEach((mem) => addMemory(companion.id, mem, "medium"));
      }

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            companionId: companion.id,
            companion,
            messages: updatedWithUser.messages.slice(-10),
            userMessage: requestText,
            settings,
            scenarioPrompt: current.scenario ? findScenario(current.scenario)?.prompt : undefined,
            memories: getMemoriesFor(companion.id).slice(0, 12),
            regenerate,
            seedBias: regenerate ? regenerateCountRef.current : 0,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Chat failed");

        const replyText = data.reply as string;
        const isImageRequest = /(send (me )?(a )?pic|picture|photo|selfie|image)/i.test(requestText) && !requestText.includes("no pic");
        const isVideoRequest = /(send (me )?(a )?video|make (me )?a video|video (of|selfie)|make it a video|movie of you)/i.test(requestText);

        // Real local image generation (ComfyUI/SD1.5) → SVG fallback.
        // Stable seed per companion keeps her looking like the same girl (Nomi/Candy consistency trick).
        const imageSeed = Math.abs(
          [...(companion.id + companion.style.hair)].reduce((h, c) => (Math.imul(31, h) + c.charCodeAt(0)) | 0, 7)
        ) % 100_000_000;
        const matureHint = settings.maturityEnabled ? ", sensual, alluring, intimate mood" : "";
        const qualitySuffix = ", cinematic lighting, highly detailed face, realistic skin texture, masterpiece, best quality";
        let imageUrl: string | undefined;
        if (!regenerate && isImageRequest) {
          const settingsNow = loadSettings();
          if (settingsNow.imageEngine !== "svg") {
            try {
              const imgRes = await fetch("/api/image", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  prompt: `${companion.name}, ${companion.style.hair}, ${companion.style.eyeColor} eyes, ${companion.style.bodyType}, wearing ${companion.style.outfit}, ${requestText}${matureHint}${qualitySuffix}`,
                  engine: settingsNow.imageEngine === "comfyui" ? "comfyui" : "sdwebui",
                  width: 512,
                  height: 640,
                  steps: 24,
                  seed: imageSeed,
                }),
              });
              const imgData = await imgRes.json();
              imageUrl = imgData?.image ?? undefined;
            } catch {
              imageUrl = undefined;
            }
          }
          if (!imageUrl) {
            imageUrl = generatePortrait(companion, requestText);
          }
        }

        // Real local video generation: SD1.5 frames → ffmpeg mp4 (server), or
        // generated frames → in-browser Ken Burns mp4/webm as a fallback.
        let videoUrl: string | undefined;
        if (!regenerate && isVideoRequest) {
          try {
            const vidRes = await fetch("/api/video-gen", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                prompt: `${companion.name}, ${companion.style.hair}, ${companion.style.eyeColor} eyes, ${companion.style.bodyType}, wearing ${companion.style.outfit}, ${requestText}`,
                frames: 3,
              }),
            });
            const vidData = await vidRes.json();
            videoUrl = vidData?.video ?? undefined;
          } catch {
            videoUrl = undefined;
          }

          if (!videoUrl) {
            const frameUrls: string[] = [];
            for (let f = 0; f < 3; f++) {
              let frame: string | undefined;
              try {
                const imgRes = await fetch("/api/image", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    prompt: `${companion.name}, ${companion.style.hair}, ${companion.style.eyeColor} eyes, wearing ${companion.style.outfit}, ${requestText}, scene ${f + 1}`,
                    engine: "comfyui",
                    width: 512,
                    height: 512,
                    steps: 16,
                    seed: 1000 + f * 9999,
                  }),
                });
                const imgData = await imgRes.json();
                frame = imgData?.image ?? undefined;
              } catch {
                frame = undefined;
              }
              frameUrls.push(frame ?? generatePortrait(companion, `${requestText} frame ${f + 1}`));
            }
            videoUrl = (await animateImagesToVideo(frameUrls, 2)) ?? undefined;
          }
        }

        const replyMsg: ChatMessage = isImageRequest
          ? {
              id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              role: "companion",
              content: replyText,
              createdAt: Date.now(),
              kind: "image",
              imageUrl,
            }
          : isVideoRequest
            ? {
                id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                role: "companion",
                content: replyText,
                createdAt: Date.now(),
                kind: "video",
                videoUrl,
              }
            : {
                id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                role: "companion",
                content: replyText,
                createdAt: Date.now(),
              };

        const updatedWithReply: ChatSession = {
          ...updatedWithUser,
          messages: [...updatedWithUser.messages, replyMsg],
          updatedAt: Date.now(),
          relationshipLevel: Math.min(100, updatedWithUser.relationshipLevel + 1),
        };
        persist(updatedWithReply);

        // Quick-reply suggestion chips for the next turn.
        setSuggestions(Array.isArray(data.suggestions) ? data.suggestions.slice(0, 3) : []);

        // Optional TTS — also forced during a voice call (unless muted).
        const updatedSettings = loadSettings();
        const isMediaReply = isImageRequest || isVideoRequest;
        const shouldSpeak = !regenerate && !isMediaReply && !muted && (updatedSettings.ttsEnabled || inCall);
        if (shouldSpeak) speak(replyText);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
        const errorMsg: ChatMessage = {
          id: `m_${Date.now()}_err`,
          role: "companion",
          content: `(System) ${msg}`,
          createdAt: Date.now(),
          kind: "system",
        };
        // On a failed regenerate, restore the reply that was dropped so nothing is lost.
        const restoredMessages = droppedMsg
          ? [...current.messages, errorMsg]
          : [...updatedWithUser.messages, errorMsg];
        persist({ ...updatedWithUser, messages: restoredMessages, updatedAt: Date.now() });
      } finally {
        setIsTyping(false);
        setRegenerating(false);
      }
    },
    [input, isTyping, regenerating, activeSession, companion, persist, speak, inCall, muted]
  );

  const pushSystemError = useCallback(
    (msg: string) => {
      const base = activeSession ?? {
        id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        companionId: companion.id,
        title: "New conversation",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        relationshipLevel: companion.relationshipLevel,
      };
      const errorMsg: ChatMessage = {
        id: `m_${Date.now()}_err`,
        role: "companion",
        content: `(System) ${msg}`,
        createdAt: Date.now(),
        kind: "system",
      };
      persist({ ...base, messages: [...base.messages, errorMsg], updatedAt: Date.now() });
    },
    [activeSession, companion, persist]
  );

  const handleRegenerate = useCallback(() => {
    if (isTyping || regenerating) return;
    void sendMessage(undefined, undefined, { regenerate: true });
  }, [sendMessage, isTyping, regenerating]);

  const deleteMessage = useCallback(
    (id: string) => {
      if (!activeSession) return;
      persist({ ...activeSession, messages: activeSession.messages.filter((m) => m.id !== id), updatedAt: Date.now() });
    },
    [activeSession, persist]
  );

  const copyMessage = useCallback((content: string) => {
    navigator.clipboard?.writeText(content).catch(() => {});
  }, []);

  const lastCompanionMsg = activeSession?.messages.filter((m) => m.role === "companion").slice(-1)[0];

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      pushSystemError("That image is over 15MB — try a smaller one.");
      return;
    }
    setUploading("image");
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await fetch("/api/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Vision analysis failed");
      setInput("");
      await sendMessage(
        `Take a look at this photo I'm sharing — tell me what you see. (local vision read: ${String(data.caption).slice(0, 300)})`,
        { imageUrl: dataUrl }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not analyze that image.";
      pushSystemError(msg);
    } finally {
      setUploading(null);
    }
  };

  const handleVideoUpload = async (file: File) => {
    if (!file) return;
    if (file.size > 80 * 1024 * 1024) {
      pushSystemError("That video is over 80MB — try a shorter clip.");
      return;
    }
    setUploading("video");
    const objectUrl = URL.createObjectURL(file);
    try {
      // 1. Extract frames in the browser (no ffmpeg needed).
      const frames = await captureVideoFrames(objectUrl, 4);
      if (frames.length === 0) throw new Error("Could not read any frames from that video.");

      // 2. Let the local vision model (moondream) read each frame.
      const captions: string[] = [];
      for (const frame of frames) {
        const res = await fetch("/api/vision", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: frame,
            prompt:
              "Describe exactly what is happening in this video frame. Mention people, actions, setting, mood. Keep it under 50 words.",
          }),
        });
        const data = await res.json();
        if (res.ok && data.caption) captions.push(String(data.caption));
      }
      const summary = captions.join(" | ").slice(0, 900) || "(no clear view of the frames)";

      // 3. Persist the video as a data URL (survives the session) and chat about it.
      const dataUrl = await fileToDataUrl(file);
      setInput("");
      await sendMessage(
        `Here's a video — tell me what you think of it. (I watched it locally, frame by frame: ${summary})`,
        { videoUrl: dataUrl }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not analyze that video.";
      pushSystemError(msg);
    } finally {
      URL.revokeObjectURL(objectUrl);
      setUploading(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = useCallback(() => {
    // Two-tap safety: first tap arms, second tap clears.
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    const empty: ChatSession = {
      ...(activeSession ?? {
        id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        companionId: companion.id,
        title: "New conversation",
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        relationshipLevel: companion.relationshipLevel,
      }),
      messages: [],
      updatedAt: Date.now(),
    };
    persist(empty);
    setConfirmClear(false);
  }, [activeSession, companion, persist, confirmClear]);

  return (
    <div className="flex flex-col h-[calc(100dvh-0px)] md:h-[calc(100dvh-32px)] max-w-3xl mx-auto">
      {/* Level-up toast */}
      {levelUp && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-40 glass-card px-4 py-2.5 text-sm font-medium animate-fade-in shadow-glow" role="status">
          {levelUp}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 glass-nav sticky top-0 z-10">
        <button
          className="btn-ghost !p-2 md:hidden"
          onClick={() => router.push("/chats")}
          aria-label="Back to chats"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <CompanionAvatar companion={companion} size={52} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">{companion.name}</p>
          <p className="text-xs text-emerald-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            {isTyping ? "typing…" : "Online now"}
          </p>
          <div className="flex items-center gap-1.5 mt-1" title="Relationship level">
            <Heart className="w-3 h-3 text-pink-400" aria-hidden="true" />
            <div className="trait-bar w-20">
              <div className="trait-fill" style={{ width: `${relationshipLevel}%` }} />
            </div>
            <span className="text-[10px] text-foreground-muted tabular-nums">{relationshipLevel}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setInCall((v) => !v)}
            className={`btn-ghost !p-2.5 ${inCall ? "!bg-pink-500/20 !border-pink-500/50" : ""}`}
            aria-label={inCall ? "End voice call" : "Start voice call"}
            title="Voice call"
          >
            {inCall ? <PhoneOff className="w-4.5 h-4.5 text-pink-300" /> : <Phone className="w-4.5 h-4.5" />}
          </button>
          <button
            onClick={() => activeSession && speak(activeSession.messages.filter((m) => m.role === "companion").slice(-1)[0]?.content ?? "")}
            className="btn-ghost !p-2.5"
            aria-label={speaking ? "Stop speaking" : "Speak last message"}
          >
            <Volume2 className={`w-4.5 h-4.5 ${speaking ? "text-pink-400" : ""}`} />
          </button>
          <button
            onClick={clearChat}
            className={`btn-ghost !p-2.5 ${confirmClear ? "!bg-red-500/20 !border-red-500/50 text-red-300" : ""}`}
            aria-label={confirmClear ? "Tap again to confirm clearing this chat" : "Clear chat"}
          >
            {confirmClear ? <span className="text-xs font-semibold px-0.5">Sure?</span> : <Trash2 className="w-4.5 h-4.5" />}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {!activeSession || activeSession.messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4 animate-fade-up">
            <CompanionAvatar companion={companion} size={96} />
            <div className="max-w-sm">
              <h2 className="font-display text-xl font-semibold mb-2">Say hi to {companion.name}</h2>
              <p className="text-foreground-muted text-sm leading-relaxed">"{companion.greeting}"</p>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                "Hi, how are you?",
                "Tell me about yourself",
                "I'd love to get to know you",
              ].map((suggestion) => (
                <button key={suggestion} onClick={() => sendMessage(suggestion)} className="chip">
                  <Sparkles className="w-3 h-3 text-pink-400" aria-hidden="true" />
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeSession.messages.map((msg) => {
              const isLastCompanion = msg.id === lastCompanionMsg?.id;
              const mediaBubble = msg.videoUrl ? (
                <div className="flex flex-col gap-1.5 max-w-[85%] animate-fade-up">
                  <div className={`msg-bubble ${msg.role === "user" ? "msg-user" : "msg-companion"}`}>
                    {msg.content && <p className="text-xs text-foreground-muted mb-1.5">{msg.content}</p>}
                    <div className="relative group/media">
                      <video
                        src={msg.videoUrl}
                        controls
                        playsInline
                        className="rounded-xl w-96 aspect-video object-cover ring-1 ring-white/10"
                      />
                      <button
                        onClick={() => downloadDataUrl(msg.videoUrl as string, `${companion.id}-${msg.id}.mp4`)}
                        className="absolute bottom-2 right-2 btn-ghost !p-2 opacity-0 group-hover/media:opacity-100 transition-opacity"
                        aria-label="Download video"
                        title="Download video"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <span className="text-[10px] text-foreground-muted/60 pl-2">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ) : msg.imageUrl && msg.role === "user" ? (
                <div className="flex flex-col gap-1.5 max-w-[85%] animate-fade-up">
                  <div className="msg-bubble msg-user">
                    {msg.content && <p className="text-xs text-foreground-muted mb-1.5">{msg.content}</p>}
                    <div className="relative group/media">
                      <img
                        src={msg.imageUrl}
                        alt="Uploaded by you"
                        className="rounded-xl w-80 aspect-square object-cover ring-1 ring-white/10"
                        loading="lazy"
                      />
                      <button
                        onClick={() => downloadDataUrl(msg.imageUrl as string, `${companion.id}-${msg.id}.png`)}
                        className="absolute bottom-2 right-2 btn-ghost !p-2 opacity-0 group-hover/media:opacity-100 transition-opacity"
                        aria-label="Download image"
                        title="Download image"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <span className="text-[10px] text-foreground-muted/60 pl-2">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ) : msg.kind === "image" ? (
                <div className="flex flex-col gap-1.5 max-w-[85%] animate-fade-up">
                  <div className="msg-bubble msg-companion">
                    <p className="text-xs text-foreground-muted mb-1.5">{msg.content}</p>
                    <div className="relative group/media">
                      <img
                        src={msg.imageUrl}
                        alt={`${companion.name} portrait`}
                        className="rounded-xl w-80 aspect-square object-cover ring-1 ring-white/10"
                        loading="lazy"
                      />
                      <button
                        onClick={() => downloadDataUrl(msg.imageUrl as string, `${companion.id}-${msg.id}.png`)}
                        className="absolute bottom-2 right-2 btn-ghost !p-2 opacity-0 group-hover/media:opacity-100 transition-opacity"
                        aria-label="Download image"
                        title="Download image"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <span className="text-[10px] text-foreground-muted/60 pl-2">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ) : (
                <div
                  className={`msg-bubble ${msg.role === "user" ? "msg-user" : msg.kind === "system" ? "msg-system" : "msg-companion"}`}
                >
                  {msg.content}
                </div>
              );

              const canRegenerate =
                msg.role === "companion" && isLastCompanion && msg.kind !== "system" && !msg.imageUrl && !msg.videoUrl;
              return (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-end gap-1.5 group`}>
                  {msg.role === "user" && (
                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 pb-0.5">
                      <button onClick={() => copyMessage(msg.content)} className="btn-ghost !p-1.5" aria-label="Copy message">
                        <Copy className="w-3 h-3" />
                      </button>
                      <button onClick={() => deleteMessage(msg.id)} className="btn-ghost !p-1.5" aria-label="Delete message">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  {mediaBubble}
                  {msg.role === "companion" && (
                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 pb-0.5">
                      <button onClick={() => copyMessage(msg.content)} className="btn-ghost !p-1.5" aria-label="Copy message">
                        <Copy className="w-3 h-3" />
                      </button>
                      <button onClick={() => deleteMessage(msg.id)} className="btn-ghost !p-1.5" aria-label="Delete message">
                        <Trash2 className="w-3 h-3" />
                      </button>
                      {canRegenerate && (
                        <button
                          onClick={handleRegenerate}
                          disabled={isTyping || regenerating}
                          className="btn-ghost !p-1.5 disabled:opacity-40"
                          aria-label="Regenerate reply"
                          title="Regenerate — swipe for a new reply"
                        >
                          {regenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {suggestions.length > 0 && !isTyping && (
              <div className="flex flex-wrap gap-2 justify-end pt-1 animate-fade-in">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="chip !bg-pink-500/10 !border-pink-500/30 text-pink-200 hover:!bg-pink-500/20"
                  >
                    <Sparkles className="w-3 h-3 text-pink-400" aria-hidden="true" />
                    {s}
                  </button>
                ))}
              </div>
            )}
            {isTyping && (
              <div className="flex justify-start">
                <div className="msg-bubble msg-companion flex items-center gap-1.5 !py-3.5">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2">
        <div className="flex items-center gap-2 glass-card p-2">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImageUpload(f);
              e.target.value = "";
            }}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleVideoUpload(f);
              e.target.value = "";
            }}
          />
          <button
            className="btn-ghost !p-2.5 shrink-0"
            aria-label="Upload a photo for me to look at"
            onClick={() => imageInputRef.current?.click()}
            disabled={!!uploading}
          >
            <Upload className="w-5 h-5" />
          </button>
          <button
            className="btn-ghost !p-2.5 shrink-0"
            aria-label="Upload a video for me to watch"
            onClick={() => videoInputRef.current?.click()}
            disabled={!!uploading}
          >
            <Film className="w-5 h-5" />
          </button>
          <button
            className="btn-ghost !p-2.5 shrink-0"
            aria-label="Send a portrait"
            onClick={() => sendMessage("Can you send me a picture of you right now?")}
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <button
            className="btn-ghost !p-2.5 shrink-0"
            aria-label="Make a video"
            onClick={() => sendMessage("Make me a little video of you, please")}
          >
            <Clapperboard className="w-5 h-5" />
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${companion.name}…`}
            className="flex-1 bg-transparent outline-none text-sm md:text-base px-2 py-2.5 placeholder:text-foreground-muted/50"
            aria-label={`Message ${companion.name}`}
          />
          <button
            className="btn-ghost !p-2.5 shrink-0"
            aria-label="Voice message (browser TTS)"
            onClick={() => {
              const last = activeSession?.messages.filter((m) => m.role === "companion").slice(-1)[0];
              if (last) speak(last.content);
            }}
          >
            <Mic className="w-5 h-5" />
          </button>
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || isTyping}
            className="btn-primary !p-3 shrink-0 disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        {uploading && (
          <p className="text-center text-[11px] text-pink-400/90 mt-2 flex items-center justify-center gap-1.5 animate-fade-in" role="status">
            <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
            {uploading === "image"
              ? "Looking at your photo with the local vision model (moondream)…"
              : "Watching your video — extracting frames with the local vision model…"}
          </p>
        )}
        <p className="text-center text-[11px] text-foreground-muted/60 mt-2">
          {companion.name} runs on your chosen AI provider · Upload a photo or video — she can see and watch locally
        </p>
      </div>

      {/* Voice call overlay */}
      {inCall && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#020203]/97 backdrop-blur-xl p-6 animate-fade-in">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-pink-500/25 animate-ping-slow" aria-hidden="true" />
            <div className="absolute inset-0 rounded-full bg-violet-600/20 animate-ping-slow" style={{ animationDelay: "0.7s" }} aria-hidden="true" />
            <CompanionAvatar companion={companion} size={144} className="relative ring-4 ring-pink-500/30" />
          </div>
          <p className="font-display text-2xl font-semibold mt-6">{companion.name}</p>
          <p className="text-sm text-foreground-muted mt-1 flex items-center gap-2">
            {speaking ? <Volume2 className="w-4 h-4 text-pink-400 animate-pulse" /> : <span className="w-4 h-4" />}
            {speaking ? "Speaking…" : "In call"} · {formatCallTime(callSeconds)}
          </p>
          <div className="flex items-center gap-4 mt-8">
            <button
              onClick={() => setMuted((v) => !v)}
              className="btn-ghost !p-4"
              aria-label={muted ? "Unmute" : "Mute"}
              title={muted ? "Unmute" : "Mute"}
            >
              {muted ? <VolumeX className="w-6 h-6 text-pink-300" /> : <Volume2 className="w-6 h-6" />}
            </button>
            <button
              onClick={() => setInCall(false)}
              className="btn-primary !p-4"
              style={{ background: "#ef4444", boxShadow: "0 4px 20px rgba(239,68,68,0.35)" }}
              aria-label="End call"
              title="End call"
            >
              <PhoneOff className="w-6 h-6" />
            </button>
          </div>
          <div className="w-full max-w-sm mt-10">
            <div className="flex items-center gap-2 glass-card p-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Talk to ${companion.name}…`}
                className="flex-1 bg-transparent outline-none text-sm px-2 py-2.5 placeholder:text-foreground-muted/50"
                aria-label="Message during call"
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isTyping || regenerating}
                className="btn-primary !p-2.5 disabled:opacity-40"
                aria-label="Send during call"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-center text-[11px] text-foreground-muted/60 mt-3">
              She hears you — her replies are spoken aloud by your browser. Free, private, local.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}