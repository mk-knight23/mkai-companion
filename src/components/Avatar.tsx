import type { Companion } from "@/lib/types";

const AVATAR_HAIR_VARIANTS = ["wave", "straight", "bun", "pony"];
const AVATAR_OUTFIT_VARIANTS = ["sweater", "dress", "blazer", "hoodie"];

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function renderHair(variant: string, hairColor: string) {
  switch (variant) {
    case "wave":
      return (
        <path
          d="M32 14c-11 0-20 9-20 20v4c0 2 1 4 3 4s3-2 3-4v-4c0-8 7-14 14-14s14 6 14 14v4c0 2 1 4 3 4s3-2 3-4v-4c0-11-9-20-20-20z"
          fill={hairColor}
        />
      );
    case "straight":
      return (
        <path
          d="M32 12c-10 0-18 9-18 20v12c0 3 2 5 4 5s4-2 4-5v-8h8v8c0 3 2 5 4 5s4-2 4-5v-8h8v8c0 3 2 5 4 5s4-2 4-5V32c0-11-8-20-18-20z"
          fill={hairColor}
        />
      );
    case "bun":
      return (
        <>
          <circle cx="50" cy="9" r="7" fill={hairColor} />
          <path
            d="M32 14c-11 0-20 9-20 20v4c0 2 1 4 3 4s3-2 3-4v-4c0-8 7-14 14-14s14 6 14 14v4c0 2 1 4 3 4s3-2 3-4v-4c0-11-9-20-20-20z"
            fill={hairColor}
          />
        </>
      );
    case "pony":
      return (
        <>
          <path
            d="M32 14c-11 0-20 9-20 20v4c0 2 1 4 3 4s3-2 3-4v-4c6 0 10-3 12-8l10 24c1 3 5 4 7 2 3-2 3-6 1-9L33 24c1-6-1-10-1-10z"
            fill={hairColor}
          />
          <path d="M32 14c-11 0-20 9-20 20v4c0 2 1 4 3 4s3-2 3-4v-4c0-8 7-14 14-14s14 6 14 14v4c0 2 1 4 3 4s3-2 3-4v-4c0-11-9-20-20-20z" fill={hairColor} />
        </>
      );
    default:
      return null;
  }
}

export function CompanionAvatar({
  companion,
  size = 80,
  className = "",
}: {
  companion: Companion;
  size?: number;
  className?: string;
}) {
  // v5: use the real generated portrait when one exists (public/companions/<id>.png).
  if (companion.portraitUrl) {
    return (
      <div
        className={`relative rounded-full flex items-center justify-center shrink-0 overflow-hidden ring-2 ring-white/10 ${className}`}
        style={{ width: size, height: size }}
        role="img"
        aria-label={`${companion.name} avatar`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={companion.portraitUrl}
          alt={companion.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <span
          className="absolute bottom-1 right-1 w-3 h-3 rounded-full border-2 border-base bg-emerald-500"
          aria-label="Online"
        />
      </div>
    );
  }

  const seed = hashCode(companion.id + companion.style.hair + companion.style.eyeColor);
  const hairVariant =
    companion.style.avatarHair ?? AVATAR_HAIR_VARIANTS[seed % AVATAR_HAIR_VARIANTS.length];
  const outfitVariant =
    companion.style.avatarOutfit ?? AVATAR_OUTFIT_VARIANTS[Math.floor(seed / 4) % AVATAR_OUTFIT_VARIANTS.length];
  const [c1, c2, c3] = companion.style.gradient;
  const hairColor =
    companion.style.avatarHairColor ??
    (seed % 3 === 0 ? "#1f2937" : seed % 3 === 1 ? "#92400e" : "#312e81");
  const skin = seed % 2 === 0 ? "#F1C27D" : "#D9A066";

  return (
    <div
      className={`relative rounded-full flex items-center justify-center shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 30% 30%, ${c2}, ${c1} 60%, ${c3})`,
      }}
      role="img"
      aria-label={`${companion.name} avatar`}
    >
      <svg
        viewBox="0 0 100 100"
        width={size * 0.72}
        height={size * 0.72}
        className="absolute bottom-0"
        aria-hidden="true"
      >
        {/* Hair */}
        {renderHair(hairVariant, hairColor)}

        {/* Body / outfit */}
        <path
          d="M30 78c0-12 9-20 20-20s20 8 20 20v22H30z"
          fill={outfitVariant === "sweater" ? "#EC4899" : outfitVariant === "dress" ? "#8B5CF6" : outfitVariant === "blazer" ? "#64748B" : "#F59E0B"}
        />

        {/* Neck */}
        <rect x="42" y="52" width="16" height="12" rx="4" fill={skin} />

        {/* Head */}
        <circle cx="50" cy="40" r="24" fill={skin} />

        {/* Eyes */}
        <circle cx="41" cy="40" r="3.5" fill="#1F2937" />
        <circle cx="59" cy="40" r="3.5" fill="#1F2937" />
        <circle cx="42.2" cy="38.8" r="1.2" fill="#fff" />
        <circle cx="60.2" cy="38.8" r="1.2" fill="#fff" />

        {/* Brows */}
        <path d="M34 33q7-3 14 0" stroke="#1F2937" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M52 33q7-3 14 0" stroke="#1F2937" strokeWidth="1.5" fill="none" strokeLinecap="round" />

        {/* Smile */}
        <path d="M42 49q8 6 16 0" stroke="#1F2937" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>

      {/* Online dot */}
      <span
        className="absolute bottom-1 right-1 w-3 h-3 rounded-full border-2 border-base bg-emerald-500"
        aria-label="Online"
      />
    </div>
  );
}

export function CompanionGlyph({ companion, size = 48 }: { companion: Companion; size?: number }) {
  return (
    <div
      className="rounded-2xl flex items-center justify-center"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${companion.style.gradient[0]}, ${companion.style.gradient[1]})`,
      }}
      role="img"
      aria-label={`${companion.name} glyph`}
    >
      <span className="text-xl" style={{ fontSize: size * 0.45 }} aria-hidden="true">
        {companion.style.vibeEmoji}
      </span>
    </div>
  );
}