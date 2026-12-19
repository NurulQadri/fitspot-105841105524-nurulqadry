import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { AppShell, type Ctx } from "@/components/fitspot/AppShell";
import { Bar, Btn, CARD, Empty, FIELD, META, PageHead, Pill } from "@/components/fitspot/ui";
import { badgesFor, confirmedRevenue, levelFor, rp, xpFor } from "@/lib/fitspot";
import { pageHead } from "@/lib/head";
import { logout, renameUser } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profil")({
  head: () => pageHead("Profil", "Ubah nama, lihat XP, level, dan badge FitSpot kamu."),
  component: () => <AppShell allow="any">{(ctx) => <Profil {...ctx} />}</AppShell>,
});

function Profil({ s, u }: Ctx) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(u.name);
  const admin = u.role === "admin";

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    renameUser(u.email, name);
    setEditing(false);
    toast("Nama disimpan");
  };

  const xp = xpFor(s, u.email);
  const { level, next, pct } = levelFor(xp);
  const confirmed = s.bookings.filter(
    (b) => b.email === u.email && b.status === "Dikonfirmasi",
  ).length;

  return (
    <>
      <PageHead
        title="Profil"
        {...(admin ? {} : { desc: "Ikut kelas, kumpulkan XP, buka badge." })}
      />
      <div className={cn(CARD, "flex flex-wrap items-center gap-4.5")}>
        <div
          aria-hidden="true"
          className="grid size-[72px] shrink-0 place-items-center rounded-full bg-primary font-display text-3xl font-extrabold text-primary-foreground"
        >
          {u.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-[200px] flex-1">
          {editing ? (
            <form onSubmit={save} className="flex flex-wrap items-center gap-2">
              <input
                autoFocus
                required
                maxLength={60}
                aria-label="Nama"
                className={cn(FIELD, "max-w-[240px]")}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Btn size="sm" type="submit">
                Simpan
              </Btn>
              <Btn
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditing(false);
                  setName(u.name);
                }}
              >
                Batal
              </Btn>
            </form>
          ) : (
            <h2 className="text-[28px] font-extrabold">{u.name}</h2>
          )}
          <div className={cn(META, "mt-1.5 items-center")}>
            <span className="wrap-anywhere">{u.email}</span>
            <Pill tone={admin ? "warn" : "ok"}>{admin ? "Admin" : "Client"}</Pill>
          </div>
        </div>
        <div className="flex gap-2">
          {editing ? null : (
            <Btn variant="ghost" size="sm" onClick={() => setEditing(true)}>
              Ubah nama
            </Btn>
          )}
          <Btn
            variant="ghost"
            size="sm"
            onClick={() => {
              logout();
              void navigate({ to: "/" });
            }}
          >
            Keluar
          </Btn>
        </div>
      </div>

      {admin ? (
        <div className="mt-4">
          <Empty title="Mode admin aktif">
            Kamu bisa mengelola kelas dan booking semua client.
          </Empty>
        </div>
      ) : (
        <>
          <div className={cn(CARD, "mt-4")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-2xl font-bold">Level {level.name}</h3>
              <b className="tabular-nums">
                {xp} XP{next ? ` / ${next.min}` : ""}
              </b>
            </div>
            <Bar
              value={pct}
              max={next ? 101 : 100}
              label={`Progres level ${pct} persen`}
              className="mt-2.5 mb-1.5 h-3"
            />
            <small className="text-muted-foreground">
              {next
                ? `${next.min - xp} XP lagi menuju ${next.name}. Kelas terkonfirmasi 100 XP, menunggu 20 XP.`
                : "Level tertinggi, kamu legenda."}
            </small>
          </div>

          <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3.5">
            <div className="rounded-3xl border-2 border-border bg-t1 px-4.5 py-4">
              <small className="block font-bold text-muted-foreground">Kelas terkonfirmasi</small>
              <strong className="font-display text-[34px] font-extrabold">{confirmed}</strong>
            </div>
            <div className="rounded-3xl border-2 border-border bg-t3 px-4.5 py-4">
              <small className="block font-bold text-muted-foreground">Total dikeluarkan</small>
              <strong className="font-display text-[26px] font-extrabold">
                {rp(confirmedRevenue(s, u.email))}
              </strong>
            </div>
          </div>

          <h3 className="mt-5 text-[22px] font-bold">Badge</h3>
          <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
            {badgesFor(s, u.email).map((b) => (
              <div
                key={b.name}
                className={cn(
                  "rounded-[18px] border-2 px-3.5 py-3",
                  b.on ? "border-foreground bg-t3" : "border-dashed border-border opacity-55",
                )}
              >
                <b className="block font-display text-[17px]">{b.name}</b>
                <small className={b.on ? "" : "text-muted-foreground"}>
                  {b.hint} · {b.on ? "didapat" : "terkunci"}
                </small>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
