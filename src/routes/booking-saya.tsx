import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { AppShell, type Ctx } from "@/components/fitspot/AppShell";
import { ClassModal, type ModalState } from "@/components/fitspot/ClassModal";
import {
  Btn,
  btnClass,
  CARD,
  Empty,
  META,
  PageHead,
  StatusPill,
  Tag,
} from "@/components/fitspot/ui";
import { fdate, findClass, rp } from "@/lib/fitspot";
import { pageHead } from "@/lib/head";
import { changeBookingStatus } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/booking-saya")({
  head: () => pageHead("Booking saya", "Lihat status booking kelas kamu dan batalkan bila perlu."),
  component: () => <AppShell allow="client">{(ctx) => <Mine {...ctx} />}</AppShell>,
});

function Mine({ s, u }: Ctx) {
  const [modal, setModal] = useState<ModalState>(null);
  const mine = s.bookings
    .filter((b) => b.email === u.email)
    .sort((a, b) => b.at.localeCompare(a.at));
  const active = mine.filter((b) => b.status !== "Dibatalkan").length;

  return (
    <>
      <PageHead
        title="Booking saya"
        desc={`${active} kelas aktif. Batalkan kapan saja kalau jadwalmu berubah.`}
        action={
          <Link to="/kelas" className={btnClass()}>
            Cari kelas lagi
          </Link>
        }
      />
      {mine.length === 0 ? (
        <Empty title="Belum ada booking">Buka halaman Kelas dan ambil slot pertamamu.</Empty>
      ) : (
        <div className="grid gap-3">
          {mine.map((b) => {
            const c = findClass(s, b.classId);
            if (!c) return null;
            return (
              <article key={b.id} className={cn(CARD, "flex flex-wrap items-center gap-3.5")}>
                <Tag cat={c.cat} />
                <div className="min-w-[180px] flex-1">
                  <h3 className="text-xl font-bold">
                    <button
                      type="button"
                      className="cursor-pointer rounded-md text-left"
                      onClick={() => setModal({ id: c.id, step: "detail" })}
                    >
                      {c.name}
                    </button>
                  </h3>
                  <div className={META}>
                    <b className="text-foreground">
                      {c.day} {c.time}
                    </b>
                    <span>{c.coach}</span>
                    <span>Dipesan {fdate(b.at)}</span>
                    <span>
                      {b.pay} · {rp(b.total)}
                    </span>
                  </div>
                </div>
                <StatusPill status={b.status} />
                {b.status === "Dibatalkan" ? null : (
                  <Btn
                    variant="danger"
                    size="sm"
                    aria-label={`Batalkan ${c.name}`}
                    onClick={() => {
                      changeBookingStatus(b.id, "Dibatalkan");
                      toast("Booking dibatalkan");
                    }}
                  >
                    Batalkan
                  </Btn>
                )}
              </article>
            );
          })}
        </div>
      )}
      <ClassModal modal={modal} onChange={setModal} s={s} u={u} />
    </>
  );
}
