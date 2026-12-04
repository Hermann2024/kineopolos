"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ClipboardList,
  Dumbbell,
  FileSignature,
  LayoutDashboard,
  LogOut,
  Receipt,
  Settings,
  Users,
  BarChart3,
  Menu,
  X,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Route,
  Video,
  ClipboardCheck,
  ListOrdered,
  ScanFace,
  Ruler,
  Activity,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/lib/actions/auth";
import type { SessionUser } from "@/lib/auth";
import { PwaChrome } from "@/components/pwa-chrome";
import { SectionLabel } from "@/components/ui";

const groups: {
  label: string;
  items: { href: string; label: string; icon: typeof LayoutDashboard }[];
}[] = [
  {
    label: "Cabinet",
    items: [
      { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
      { href: "/agenda", label: "Agenda", icon: CalendarDays },
      { href: "/checkin", label: "Salle d’attente", icon: ClipboardCheck },
      { href: "/file-attente", label: "File intelligente", icon: ListOrdered },
    ],
  },
  {
    label: "Clinique",
    items: [
      { href: "/patients", label: "Patients", icon: Users },
      { href: "/seances", label: "Séances IA", icon: ClipboardList },
      { href: "/scores", label: "Scores PROMs", icon: Activity },
      { href: "/protocoles", label: "Protocoles", icon: Route },
      { href: "/exercices", label: "Exercices", icon: Dumbbell },
    ],
  },
  {
    label: "Outils",
    items: [
      { href: "/outils", label: "Outils 2026", icon: Sparkles },
      { href: "/posture", label: "Posture caméra", icon: ScanFace },
      { href: "/goniometre", label: "Goniomètre", icon: Ruler },
      { href: "/teleconsultation", label: "Téléconsult", icon: Video },
    ],
  },
  {
    label: "Gestion",
    items: [
      { href: "/factures", label: "Factures", icon: Receipt },
      { href: "/sesam-vitale", label: "Sesam-Vitale", icon: ShieldCheck },
      { href: "/messages", label: "SMS / WhatsApp", icon: MessageSquare },
      { href: "/consentements", label: "Consentements", icon: FileSignature },
      { href: "/statistiques", label: "Statistiques", icon: BarChart3 },
      { href: "/parametres", label: "Cabinet", icon: Settings },
      { href: "/profil", label: "Mon profil", icon: UserRound },
    ],
  },
];

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="nav-scroll space-y-5 overflow-y-auto pr-1">
      {groups.map((group) => (
        <div key={group.label}>
          <SectionLabel>{group.label}</SectionLabel>
          <nav className="space-y-0.5">
            {group.items.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onNavigate}
                  className={cn(
                    "app-nav-link flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                    active
                      ? "is-active text-white shadow-[0_10px_22px_-14px_rgba(12,107,111,0.9)]"
                      : "text-[var(--muted)] hover:bg-[var(--mist)] hover:text-[var(--ink)]",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0 opacity-90" />
                  <span className="truncate">{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      ))}
    </div>
  );
}

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const initials = `${user.firstName[0] || ""}${user.lastName[0] || ""}`.toUpperCase();

  return (
    <div className="min-h-screen app-canvas">
      <PwaChrome />
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        <aside className="app-aside hidden w-[272px] shrink-0 flex-col border-r border-[var(--line)] p-5 backdrop-blur-md lg:flex">
          <Link href="/dashboard" className="mb-6 block">
            <div className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-[var(--ink)]">
              Kiné<span className="text-[var(--brand)]">opolos</span>
            </div>
            <p className="mt-1 truncate text-xs text-[var(--muted)]">
              {user.organizationName}
            </p>
          </Link>
          <div className="min-h-0 flex-1">
            <NavLinks pathname={pathname} />
          </div>
          <form action={logoutAction} className="mt-4 border-t border-[var(--line)] pt-4">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--mist)] hover:text-[var(--ink)]"
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </button>
          </form>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="app-topbar sticky top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 backdrop-blur-md lg:px-8">
            <button
              type="button"
              className="rounded-xl p-2 text-[var(--ink)] transition hover:bg-[var(--mist)] lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="lg:hidden">
              <span className="font-[family-name:var(--font-display)] text-lg tracking-tight">
                Kiné<span className="text-[var(--brand)]">opolos</span>
              </span>
            </div>

            <Link
              href="/profil"
              className="ml-auto flex items-center gap-3 rounded-2xl border border-transparent px-2 py-1.5 transition hover:border-[var(--line)] hover:bg-white/90"
            >
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-[var(--muted)]">Plan {user.plan}</p>
              </div>
              <div className="avatar-ring flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand-soft)] text-sm font-bold text-[var(--brand-dark)]">
                {initials}
              </div>
            </Link>
          </header>

          {open ? (
            <div className="app-mobile-drawer max-h-[70vh] overflow-y-auto border-b border-[var(--line)] p-4 lg:hidden">
              <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
              <form action={logoutAction} className="mt-4">
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--muted)] transition hover:bg-[var(--mist)]"
                >
                  <LogOut className="h-4 w-4" />
                  Déconnexion
                </button>
              </form>
            </div>
          ) : null}

          <main className="animate-rise flex-1 px-3.5 py-4 sm:px-5 sm:py-6 lg:px-8 lg:py-7">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
