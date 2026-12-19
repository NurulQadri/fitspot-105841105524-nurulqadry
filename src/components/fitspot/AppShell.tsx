import { useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarCog,
  Dumbbell,
  LayoutDashboard,
  ListChecks,
  Ticket,
  UserRound,
} from "lucide-react";

import { currentUser, pendingCount, type AppState, type Role, type User } from "@/lib/fitspot";
import { useApp } from "@/lib/store";

import { Logo, ThemeButton } from "./ui";

const NAV = {
  client: [
    { to: "/kelas", label: "Kelas", short: "Kelas", Icon: Dumbbell },
    { to: "/booking-saya", label: "Booking saya", short: "Booking", Icon: Ticket },
    { to: "/profil", label: "Profil", short: "Profil", Icon: UserRound },
  ],
  admin: [
    { to: "/dashboard", label: "Dashboard", short: "Dashboard", Icon: LayoutDashboard },
    { to: "/kelola-kelas", label: "Kelola kelas", short: "Kelas", Icon: CalendarCog },
    { to: "/semua-booking", label: "Semua booking", short: "Booking", Icon: ListChecks },
    { to: "/profil", label: "Profil", short: "Profil", Icon: UserRound },
  ],
} as const;

export function homeFor(role: Role) {
  return role === "admin" ? "/dashboard" : "/kelas";
}

export interface Ctx {
  s: AppState;
  u: User;
}

/** Page frame for signed-in pages: top bar, bottom tab bar on phones, and the role check. */
export function AppShell({
  allow,
  children,
}: {
  allow: Role | "any";
  children: (ctx: Ctx) => ReactNode;
}) {
  const s = useApp();
  const navigate = useNavigate();
  const u = s ? currentUser(s) : null;
  const loaded = s !== null;
  const role = u?.role ?? null;

  useEffect(() => {
    if (!loaded) return;
    if (!role) void navigate({ to: "/", replace: true });
    else if (allow !== "any" && role !== allow) void navigate({ to: homeFor(role), replace: true });
  }, [loaded, role, allow, navigate]);

  if (!s || !u || (allow !== "any" && u.role !== allow)) return <div className="min-h-screen" />;

  const items = NAV[u.role];
  const pc = u.role === "admin" ? pendingCount(s) : 0;
  const badge = (to: string) =>
    to === "/semua-booking" && pc > 0 ? (
      <span
        aria-label={`${pc} menunggu`}
        className="rounded-full bg-pink px-1.5 text-[11px] leading-[1.5] font-extrabold text-primary-foreground"
      >
        {pc}
      </span>
    ) : null;

  return (
    <div className="min-h-screen px-4">
      <header className="sticky top-0 z-20 -mx-4 border-b border-border bg-background px-4 py-3">
        <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-4">
          <Link to={homeFor(u.role)}>
            <Logo />
          </Link>
          <nav aria-label="Menu utama" className="ml-auto hidden gap-1 md:flex">
            {items.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 font-bold text-muted-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background"
              >
                {n.label}
                {badge(n.to)}
              </Link>
            ))}
          </nav>
          <div className="flex min-w-0 items-center gap-2">
            <ThemeButton theme={s.theme} />
            <span className="hidden max-w-[110px] truncate font-bold md:block">{u.name}</span>
            <div
              aria-hidden="true"
              className="grid size-[34px] shrink-0 place-items-center rounded-full bg-primary font-extrabold text-primary-foreground"
            >
              {u.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1040px] min-w-0 pt-6 pb-28 md:pb-12">
        {children({ s, u })}
      </main>

      <nav
        aria-label="Menu bawah"
        className="fixed inset-x-0 bottom-0 z-25 flex gap-1 border-t border-border bg-card px-2 pt-2 pb-[calc(8px+env(safe-area-inset-bottom,0px))] md:hidden"
      >
        {items.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            aria-label={n.label}
            className="relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-xs font-bold text-muted-foreground aria-[current=page]:bg-lime aria-[current=page]:text-lime-foreground"
          >
            <n.Icon className="size-5" />
            <span className="truncate">{n.short}</span>
            <span className="absolute top-0.5 right-[18%]">{badge(n.to)}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
