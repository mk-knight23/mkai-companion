"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu, Heart, Home, MessageCircle, Plus, Settings, Sparkles, Users, Wand2 } from "lucide-react";
import { NavLink } from "./ui";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/companions", label: "Companions", icon: Users },
  { href: "/chats", label: "Messages", icon: MessageCircle },
  { href: "/models", label: "Local Models", icon: Cpu },
  { href: "/scenarios", label: "Scenarios", icon: Sparkles },
  { href: "/builder", label: "Create Persona", icon: Plus },
  { href: "/memory", label: "Memory", icon: Heart },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col gap-1.5 p-4 h-screen sticky top-0 border-r border-white/5 bg-deep/60 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-2.5 px-3 py-3 mb-2">
          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 flex items-center justify-center shadow-glow">
            <Wand2 className="w-5 h-5 text-white" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display font-bold text-lg leading-tight">MKAI</p>
            <p className="text-[11px] text-foreground-muted leading-tight">Companion</p>
          </div>
        </Link>

        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} href={item.href} active={pathname === item.href}>
              <item.icon className="w-4.5 h-4.5" aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="mt-auto px-3 py-4">
          <div className="glass-card p-3.5 text-center">
            <p className="text-xs text-foreground-muted leading-relaxed">
              100% free · open source · your data stays in your browser
            </p>
            <p className="text-[11px] text-pink-300/70 mt-1.5">No paywalls. Ever.</p>
            <div className="mt-3 flex justify-center">
              <ThemeToggle compact />
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-nav border-t border-white/5 flex items-center justify-around py-2 px-2"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.slice(0, 4).map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl min-w-14 transition-all duration-200 ${
                active ? "text-pink-400" : "text-foreground-muted hover:text-foreground"
              }`}
              aria-label={item.label}
            >
              <item.icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}