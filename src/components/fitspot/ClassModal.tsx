import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  findClass,
  hasActiveBooking,
  isPromoValid,
  PAYS,
  rp,
  taken,
  totalFor,
  userName,
  type AppState,
  type Booking,
  type FitClass,
  type PayId,
  type User,
} from "@/lib/fitspot";
import { book } from "@/lib/store";
import { cn } from "@/lib/utils";

import { Bar, Btn, btnClass, FavButton, FIELD, LABEL, Pill, Tag } from "./ui";

export type ModalState = { id: number; step: "detail" | "checkout" } | null;

export function ClassModal({
  modal,
  onChange,
  s,
  u,
}: {
  modal: ModalState;
  onChange: (m: ModalState) => void;
  s: AppState;
  u: User;
}) {
  const c = modal ? findClass(s, modal.id) : undefined;
  return (
    <Dialog open={modal !== null && c !== undefined} onOpenChange={(o) => !o && onChange(null)}>
      <DialogContent aria-describedby={undefined}>
        {modal && c ? (
          <Body
            key={`${modal.id}-${modal.step}`}
            c={c}
            step={modal.step}
            s={s}
            u={u}
            onChange={onChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function Body({
  c,
  step,
  s,
  u,
  onChange,
}: {
  c: FitClass;
  step: "detail" | "checkout";
  s: AppState;
  u: User;
  onChange: (m: ModalState) => void;
}) {
  const [done, setDone] = useState<Booking | null>(null);
  if (done) return <Done c={c} b={done} onClose={() => onChange(null)} />;
  if (step === "checkout")
    return (
      <Checkout
        c={c}
        u={u}
        onBack={() => onChange({ id: c.id, step: "detail" })}
        onClose={() => onChange(null)}
        onDone={setDone}
      />
    );
  return <Detail c={c} s={s} u={u} onChange={onChange} />;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-background px-3 py-2.5">
      <small className="block text-xs font-bold text-muted-foreground">{label}</small>
      <b>{value}</b>
    </div>
  );
}

function Detail({
  c,
  s,
  u,
  onChange,
}: {
  c: FitClass;
  s: AppState;
  u: User;
  onChange: (m: ModalState) => void;
}) {
  const navigate = useNavigate();
  const t = taken(s, c.id);
  const full = t >= c.cap;
  const mine = u.role === "client" && hasActiveBooking(s, u.email, c.id);
  const isFav = (s.favs[u.email] ?? []).includes(c.id);
  const people = s.bookings.filter((b) => b.classId === c.id && b.status !== "Dibatalkan");

  return (
    <div>
      <div className="flex items-center gap-2 pr-12">
        <Tag cat={c.cat} />
        {u.role === "client" ? <FavButton email={u.email} classId={c.id} on={isFav} /> : null}
      </div>
      <DialogTitle className="mt-2.5 mb-1.5 font-display text-[28px] font-extrabold">
        {c.name}
      </DialogTitle>
      <p className="mb-1.5 text-muted-foreground">
        {c.desc || "Kelas seru bareng coach terbaik di studio."}
      </p>
      <div className="my-3.5 grid grid-cols-2 gap-2.5">
        <Fact label="Jadwal" value={`${c.day} · ${c.time}`} />
        <Fact label="Durasi" value={`${c.dur} menit`} />
        <Fact label="Coach" value={c.coach} />
        <Fact label="Level" value={c.level} />
        <div className="col-span-2">
          <Fact label="Yang dibawa" value={c.bring || "Pakaian olahraga dan botol minum"} />
        </div>
      </div>
      <b className="mb-1.5 block">{full ? "Penuh" : `Sisa ${c.cap - t} dari ${c.cap} slot`}</b>
      <Bar value={t} max={c.cap} label={`Terisi ${t} dari ${c.cap}`} />

      {u.role === "admin" ? (
        <>
          <h3 className="mt-3.5 text-base font-bold">Peserta ({t})</h3>
          {people.length ? (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {people.map((b) => (
                <li
                  key={b.id}
                  className="rounded-full bg-background px-2.5 py-0.5 text-[13px] font-bold"
                >
                  {userName(s, b.email)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">Belum ada peserta.</p>
          )}
        </>
      ) : null}

      <div className="mt-4.5">
        {u.role === "admin" ? (
          <Btn
            block
            onClick={() => {
              onChange(null);
              void navigate({ to: "/kelola-kelas", search: { edit: c.id } });
            }}
          >
            Edit kelas ini
          </Btn>
        ) : mine ? (
          <Btn block disabled>
            Sudah dibooking
          </Btn>
        ) : full ? (
          <Btn block disabled>
            Kelas penuh
          </Btn>
        ) : (
          <Btn block onClick={() => onChange({ id: c.id, step: "checkout" })}>
            Booking · {rp(c.price)}
          </Btn>
        )}
      </div>
    </div>
  );
}

function Checkout({
  c,
  u,
  onBack,
  onClose,
  onDone,
}: {
  c: FitClass;
  u: User;
  onBack: () => void;
  onClose: () => void;
  onDone: (b: Booking) => void;
}) {
  const [pay, setPay] = useState<PayId>("qris");
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState("");
  const [msg, setMsg] = useState("");
  const promoOk = isPromoValid(promo);
  const total = totalFor(c.price, promo);

  const applyPromo = () => {
    const v = promoInput.trim().toUpperCase();
    setPromoInput(v);
    setPromo(v);
    setMsg(isPromoValid(v) ? "Kode dipakai, diskon 10%." : v ? "Kode tidak dikenal." : "Isi kodenya dulu.");
  };

  const confirm = () => {
    const label = PAYS.find((p) => p.id === pay)?.label ?? "QRIS";
    const r = book(u.email, c.id, label, promo);
    if (r.ok) onDone(r.booking);
    else {
      toast(r.error);
      onClose();
    }
  };

  return (
    <div>
      <DialogTitle className="mb-2.5 font-display text-[28px] font-extrabold">Checkout</DialogTitle>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Tag cat={c.cat} />
        <b>{c.name}</b>
        <span className="text-sm text-muted-foreground">
          {c.day} {c.time}
        </span>
      </div>

      <h3 className="mt-4 text-base font-bold">Metode bayar</h3>
      <div role="radiogroup" aria-label="Metode bayar" className="my-2.5 grid gap-2 sm:grid-cols-2">
        {PAYS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={pay === p.id}
            onClick={() => setPay(p.id)}
            className={cn(
              "cursor-pointer rounded-2xl border-2 px-3 py-2.5 text-left",
              pay === p.id ? "border-primary bg-t1" : "border-border",
            )}
          >
            <b>{p.label}</b>
            <small className="block text-xs text-muted-foreground">{p.hint}</small>
          </button>
        ))}
      </div>

      <label htmlFor="promo" className={cn(LABEL, "mt-1.5")}>
        Kode promo
      </label>
      <div className="flex gap-2">
        <input
          id="promo"
          className={cn(FIELD, "min-w-0 flex-1")}
          placeholder="Coba GENZ10"
          value={promoInput}
          maxLength={20}
          onChange={(e) => setPromoInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") applyPromo();
          }}
        />
        <Btn variant="ghost" size="sm" onClick={applyPromo}>
          Pakai
        </Btn>
      </div>
      <p role="status" className={cn("mt-2 min-h-5 font-bold", promoOk ? "text-ok" : "text-bad")}>
        {msg}
      </p>

      <div className="mt-3 grid gap-1 border-t-2 border-dashed border-border pt-3">
        <div className="flex justify-between gap-2">
          <span>Harga kelas</span>
          <span>{rp(c.price)}</span>
        </div>
        {promoOk ? (
          <div className="flex justify-between gap-2">
            <span>Diskon 10%</span>
            <span>-{rp(c.price - total)}</span>
          </div>
        ) : null}
        <div className="flex justify-between gap-2 font-display text-2xl font-extrabold">
          <span>Total</span>
          <span>{rp(total)}</span>
        </div>
      </div>

      <div className="mt-4.5 flex gap-2">
        <Btn className="flex-1" onClick={confirm}>
          Konfirmasi booking
        </Btn>
        <Btn variant="ghost" onClick={onBack}>
          Kembali
        </Btn>
      </div>
    </div>
  );
}

const CONFETTI = ["bg-lime", "bg-pink", "bg-primary", "bg-t4"];

function Done({ c, b, onClose }: { c: FitClass; b: Booking; onClose: () => void }) {
  const [bits] = useState(() =>
    Array.from({ length: 28 }, (_, i) => ({
      left: Math.round(Math.random() * 100),
      delay: (Math.random() * 0.5).toFixed(2),
      color: CONFETTI[i % CONFETTI.length] ?? "bg-lime",
    })),
  );
  return (
    <div className="pt-3.5 text-center">
      <div
        aria-hidden="true"
        data-testid="confetti"
        className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
      >
        {bits.map((x, i) => (
          <i
            key={i}
            className={cn("absolute -top-4 h-3.5 w-2 animate-confetti rounded-xs", x.color)}
            style={{ left: `${x.left}%`, animationDelay: `${x.delay}s` }}
          />
        ))}
      </div>
      <DialogTitle className="font-display text-[54px] leading-none font-extrabold tracking-tighter">
        Slot{" "}
        <em className="inline-block -rotate-3 rounded-[.15em] bg-lime px-[.12em] text-lime-foreground not-italic">
          aman
        </em>
      </DialogTitle>
      <p className="mt-3.5 text-muted-foreground">
        {c.name} · {c.day} {c.time}
      </p>
      <p className="my-2">
        <b>{rp(b.total)}</b> via {b.pay}
      </p>
      <p>
        <Pill tone="warn">Menunggu konfirmasi admin</Pill>
      </p>
      <div className="mt-4.5 flex flex-wrap justify-center gap-2">
        <Link to="/booking-saya" className={btnClass()} onClick={onClose}>
          Lihat booking saya
        </Link>
        <Btn variant="ghost" onClick={onClose}>
          Tutup
        </Btn>
      </div>
    </div>
  );
}

