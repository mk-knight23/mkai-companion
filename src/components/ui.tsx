"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

// --- Buttons ---
export function PrimaryButton({
  children,
  onClick,
  className = "",
  disabled,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`btn-primary ${className}`}>
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  className = "",
  disabled,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`btn-ghost ${className}`}>
      {children}
    </button>
  );
}

// --- Back button ---
export function BackButton({ href }: { href: string }) {
  const router = useRouter();
  return (
    <button
      onClick={() => (href ? router.push(href) : router.back())}
      className="btn-ghost !p-2.5"
      aria-label="Go back"
    >
      <ArrowLeft className="w-5 h-5" />
    </button>
  );
}

// --- Chip filter ---
export function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button className={`chip ${active ? "chip-active" : ""}`} onClick={onClick}>
      {children}
    </button>
  );
}

// --- Trait bar ---
export function TraitBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-foreground-muted w-24 shrink-0 capitalize">{label}</span>
      <div className="trait-bar flex-1">
        <div className="trait-fill" style={{ width: `${value}%` }} />
      </div>
      <span className="text-sm text-foreground-muted w-8 text-right tabular-nums">{value}</span>
    </div>
  );
}

// --- Section heading ---
export function SectionTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-xl md:text-2xl font-bold tracking-tight ${className}`}>{children}</h2>;
}

// --- Empty state ---
export function EmptyState({ icon, title, subtitle, action }: { icon: ReactNode; title: string; subtitle: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3 animate-fade-up">
      <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-foreground-muted">
        {icon}
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-sm text-foreground-muted max-w-sm">{subtitle}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

// --- Nav link ---
export function NavLink({ href, active, children }: { href: string; active?: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
        active ? "bg-white/8 text-white" : "text-foreground-muted hover:bg-white/5 hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}