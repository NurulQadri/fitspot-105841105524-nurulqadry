import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { AppShell, type Ctx } from "@/components/fitspot/AppShell";
import { ClassModal, type ModalState } from "@/components/fitspot/ClassModal";
import { Bar, CARD, PageHead, StatusPill } from "@/components/fitspot/ui";
import { confirmedRevenue, fdate, findClass, pendingCount, rp, taken, userName } from "@/lib/fitspot";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => pageHead("Dashboard studio", "Ringkasan kelas, keterisian, pendapatan dan booking terbaru."),
  component: () => <AppShell allow="admin">{(ctx) => <Dash {...ctx} />}</AppShell>,
});

function Dash({ s, u }: Ctx) {
  const [modal, setModal] = useState<ModalState>(null);
  const stats = [
    { label: "Total kelas", value: s.classes.length, tint: "bg-t1" },
    { label: "Booking aktif", value: s.bookings.filter((b) => b.status !== "Dibatalkan").length, tint: "bg-t3" },
    { label: "Menunggu konfirmasi", value: pendingCount(s), tint: "bg-t2" },
    { label: "Client terdaftar", value: s.users.filter((x) => x.role === "client").length, tint: "bg-t4" },
  ];
  const recent = [...s.bookings].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);

  return (
    <>
      <PageHead
        title="Dashboard studio"
        desc="Ringkasan kelas dan booking. Klik kelas untuk lihat siapa saja yang sudah ikut."
      />
      <div className="mb-5.5 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3.5">
        {stats.map((x) => (
          <div key={x.label} className={cn("rounded-3xl border-2 border-border px-4.5 py-4", x.tint)}>
            <small className="block font-bold text-muted-foreground">{x.label}</small>
            <strong className="font-display text-[34px] font-extrabold tracking-tight">{x.value}</strong>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <section className={CARD}>
          <h2 className="mb-2.5 text-[22px] font-bold">Keterisian kelas</h2>
          {s.classes.map((c) => {
            const t = taken(s, c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-label={`Lihat detail ${c.name}`}
                onClick={() => setModal({ id: c.id, step: "detail" })}
                className="block w-full cursor-pointer rounded-2xl p-2 text-left hover:bg-background"
              >
                <div className="mb-1.5 flex justify-between gap-2">
                  <b>{c.name}</b>
                  <span className="text-muted-foreground tabular-nums">
                    {t}/{c.cap}
                  </span>
                </div>
                <Bar value={t} max={c.cap} label={`Terisi ${t} dari ${c.cap}`} />
              </button>
            );
          })}
        </section>
        <section className={CARD}>
          <h2 className="text-[22px] font-bold">Pendapatan terkonfirmasi</h2>
          <div className="mt-1.5 mb-3.5 font-display text-[32px] font-extrabold">
            {rp(confirmedRevenue(s))}
          </div>
          <h3 className="text-base font-bold text-muted-foreground">Booking terbaru</h3>
          {recent.map((b) => (
            <div
              key={b.id}
              className="mt-2.5 flex items-center justify-between gap-3 border-t border-border pt-2.5"
            >
              <div className="min-w-0">
                <b className="block truncate">{userName(s, b.email)}</b>
                <div className="text-sm text-muted-foreground">
                  {findClass(s, b.classId)?.name ?? "-"} · {fdate(b.at)}
                </div>
              </div>
              <StatusPill status={b.status} />
            </div>
          ))}
        </section>
      </div>
      <ClassModal modal={modal} onChange={setModal} s={s} u={u} />
    </>
  );
}
