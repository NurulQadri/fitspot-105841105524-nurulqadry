import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { z } from "zod";

import { AppShell, type Ctx } from "@/components/fitspot/AppShell";
import { ClassModal, type ModalState } from "@/components/fitspot/ClassModal";
import {
  Bar,
  Btn,
  CARD,
  Chip,
  Empty,
  FavButton,
  META,
  PageHead,
  Pick,
  Pill,
  Tag,
  TINT,
} from "@/components/fitspot/ui";
import {
  CATS,
  DAYS,
  hasActiveBooking,
  rp,
  sortClasses,
  taken,
  type FitClass,
  type SortKey,
} from "@/lib/fitspot";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  kategori: z.string().optional(),
  q: z.string().optional(),
  urut: z.string().optional(),
  tampilan: z.string().optional(),
  favorit: z.boolean().optional(),
});

export const Route = createFileRoute("/kelas")({
  validateSearch: searchSchema,
  head: () =>
    pageHead("Kelas", "Cari kelas fitness, simpan favorit, lihat jadwal mingguan, lalu booking."),
  component: () => <AppShell allow="client">{(ctx) => <Kelas {...ctx} />}</AppShell>,
});

const SORTS = [
  { value: "jadwal", label: "Urut jadwal" },
  { value: "harga", label: "Harga termurah" },
  { value: "slot", label: "Slot terbanyak" },
] as const;

function Kelas({ s, u }: Ctx) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [modal, setModal] = useState<ModalState>(null);

  const patch = (p: Partial<z.infer<typeof searchSchema>>) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...p }), replace: true });

  const cat = CATS.find((c) => c === search.kategori) ?? null;
  const sort: SortKey = SORTS.find((x) => x.value === search.urut)?.value ?? "jadwal";
  const week = search.tampilan === "minggu";
  const favOnly = search.favorit === true;
  const q = (search.q ?? "").toLowerCase();
  const favs = s.favs[u.email] ?? [];

  const list = sortClasses(
    s,
    s.classes.filter(
      (c) =>
        (!cat || c.cat === cat) &&
        (!favOnly || favs.includes(c.id)) &&
        (!q || `${c.name} ${c.coach} ${c.cat}`.toLowerCase().includes(q)),
    ),
    sort,
  );

  return (
    <>
      <PageHead
        title={`Halo, ${u.name.split(" ")[0] ?? u.name}. Mau gerak apa minggu ini?`}
        desc="Klik kelas untuk lihat detail, simpan favorit, lalu checkout. Booking baru menunggu konfirmasi admin."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Chip pressed={!cat} onClick={() => patch({ kategori: undefined })}>
          Semua
        </Chip>
        {CATS.map((k) => (
          <Chip key={k} pressed={cat === k} onClick={() => patch({ kategori: k })}>
            {k}
          </Chip>
        ))}
        <Chip pressed={favOnly} onClick={() => patch({ favorit: favOnly ? undefined : true })}>
          <Heart className="size-4" fill="currentColor" /> Favorit ({favs.length})
        </Chip>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <input
          type="search"
          aria-label="Cari kelas"
          placeholder="Cari kelas atau coach"
          maxLength={60}
          value={search.q ?? ""}
          onChange={(e) => patch({ q: e.target.value || undefined })}
          className="w-full max-w-[300px] rounded-full border-2 border-border bg-card px-4.5 py-2 placeholder:text-muted-foreground"
        />
        <Pick
          label="Urutkan"
          value={sort}
          options={SORTS}
          onChange={(v) => patch({ urut: v === "jadwal" ? undefined : v })}
        />
        <div
          role="group"
          aria-label="Tampilan"
          className="inline-flex overflow-hidden rounded-full border-2 border-border bg-card"
        >
          {(["Kartu", "Minggu"] as const).map((v) => {
            const on = (v === "Minggu") === week;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={on}
                onClick={() => patch({ tampilan: v === "Minggu" ? "minggu" : undefined })}
                className={cn(
                  "cursor-pointer px-4 py-2 font-bold",
                  on ? "bg-foreground text-background" : "text-muted-foreground",
                )}
              >
                {v}
              </button>
            );
          })}
        </div>
        <span className="ml-auto font-bold text-muted-foreground">{list.length} kelas</span>
      </div>

      {list.length === 0 ? (
        <Empty title="Kelasnya belum ketemu">
          Coba kata kunci, kategori, atau filter favorit yang lain.
        </Empty>
      ) : week ? (
        <div className="grid grid-cols-[repeat(7,minmax(150px,1fr))] gap-2.5 overflow-x-auto pb-2">
          {DAYS.map((d) => {
            const items = list.filter((c) => c.day === d);
            return (
              <section key={d} className="min-w-0 rounded-[18px] border-2 border-border bg-card p-2.5">
                <h3 className="mb-2 text-base font-bold">{d}</h3>
                {items.length === 0 ? (
                  <p className="text-[13px] text-muted-foreground">Libur</p>
                ) : (
                  items.map((c) => {
                    const left = c.cap - taken(s, c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setModal({ id: c.id, step: "detail" })}
                        className={cn(
                          "mb-1.5 block w-full cursor-pointer rounded-xl px-2.5 py-2 text-left transition-transform hover:scale-103",
                          TINT[c.cat],
                        )}
                      >
                        <b className="block leading-tight">{c.name}</b>
                        <small className="opacity-80">
                          {c.time} · {left > 0 ? `${left} slot` : "penuh"}
                        </small>
                      </button>
                    );
                  })
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
          {list.map((c) => (
            <ClassCard
              key={c.id}
              c={c}
              t={taken(s, c.id)}
              mine={hasActiveBooking(s, u.email, c.id)}
              fav={favs.includes(c.id)}
              email={u.email}
              onOpen={(step) => setModal({ id: c.id, step })}
            />
          ))}
        </div>
      )}

      <ClassModal modal={modal} onChange={setModal} s={s} u={u} />
    </>
  );
}

function ClassCard({
  c,
  t,
  mine,
  fav,
  email,
  onOpen,
}: {
  c: FitClass;
  t: number;
  mine: boolean;
  fav: boolean;
  email: string;
  onOpen: (step: "detail" | "checkout") => void;
}) {
  const full = t >= c.cap;
  const left = c.cap - t;
  return (
    <article
      className={cn(
        CARD,
        "flex flex-col gap-3 transition-[transform,border-color] duration-150 hover:-translate-y-0.5 hover:border-foreground",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Tag cat={c.cat} />
        <span className="flex items-center gap-1">
          <Pill tone={full ? "bad" : left <= 3 ? "warn" : "ok"}>
            {full ? "Penuh" : `Sisa ${left} slot`}
          </Pill>
          <FavButton email={email} classId={c.id} on={fav} />
        </span>
      </div>
      <h3 className="text-[22px] font-bold">
        <button
          type="button"
          onClick={() => onOpen("detail")}
          className="cursor-pointer rounded-md text-left decoration-lime decoration-3 hover:underline"
        >
          {c.name}
        </button>
      </h3>
      <div className={META}>
        <b className="text-foreground">
          {c.day} {c.time}
        </b>
        <span>{c.dur} menit</span>
        <span>{c.level}</span>
      </div>
      <div className={META}>
        <span>
          Bareng <b className="text-foreground">{c.coach}</b>
        </span>
      </div>
      <Bar value={t} max={c.cap} label={`Terisi ${t} dari ${c.cap}`} />
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-xl font-extrabold">{rp(c.price)}</span>
        <span className="flex gap-1.5">
          <Btn variant="ghost" size="sm" onClick={() => onOpen("detail")}>
            Detail
          </Btn>
          <Btn
            size="sm"
            disabled={mine || full}
            aria-label={mine || full ? undefined : `Booking ${c.name}`}
            onClick={() => onOpen("checkout")}
          >
            {mine ? "Sudah dibooking" : full ? "Penuh" : "Booking"}
          </Btn>
        </span>
      </div>
    </article>
  );
}
