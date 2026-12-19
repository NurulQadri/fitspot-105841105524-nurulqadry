import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { AppShell, type Ctx } from "@/components/fitspot/AppShell";
import { Btn, CARD, FIELD, LABEL, PageHead, Pick, Tag } from "@/components/fitspot/ui";
import {
  CATS,
  DAYS,
  findClass,
  LEVELS,
  rp,
  taken,
  type Cat,
  type Day,
  type FitClass,
  type Level,
} from "@/lib/fitspot";
import { pageHead } from "@/lib/head";
import { removeClass, saveClass } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/kelola-kelas")({
  validateSearch: (search: Record<string, unknown>): { edit?: number } => {
    const raw = search["edit"];
    const n = typeof raw === "number" ? raw : Number.NaN;
    return Number.isFinite(n) ? { edit: n } : {};
  },
  head: () => pageHead("Kelola kelas", "Tambah, ubah, atau hapus jadwal kelas FitSpot."),
  component: () => <AppShell allow="admin">{(ctx) => <Manage {...ctx} />}</AppShell>,
});

const opts = <T extends string>(list: readonly T[]) => list.map((v) => ({ value: v, label: v }));

function Manage({ s }: Ctx) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [editing, setEditing] = useState<"new" | number | null>(search.edit ?? null);
  const [confirmDel, setConfirmDel] = useState<number | null>(null);

  useEffect(() => {
    if (search.edit !== undefined) setEditing(search.edit);
  }, [search.edit]);

  const close = () => {
    setEditing(null);
    if (search.edit !== undefined) void navigate({ to: ".", search: {}, replace: true });
  };
  const current = typeof editing === "number" ? findClass(s, editing) : undefined;

  return (
    <>
      <PageHead
        title="Kelola kelas"
        desc="Tambah, ubah, atau hapus jadwal kelas. Booking pada kelas yang dihapus ikut hilang."
        action={<Btn onClick={() => setEditing("new")}>Tambah kelas</Btn>}
      />
      {editing !== null && (editing === "new" || current) ? (
        <ClassForm key={String(editing)} initial={current} onClose={close} />
      ) : null}

      <div className={cn(CARD, "overflow-x-auto")}>
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr className="text-left text-xs tracking-wider text-muted-foreground uppercase">
              <th className="px-2.5 py-2">Kelas</th>
              <th className="px-2.5 py-2">Coach</th>
              <th className="px-2.5 py-2">Jadwal</th>
              <th className="px-2.5 py-2 text-right">Terisi</th>
              <th className="px-2.5 py-2 text-right">Harga</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {s.classes.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <td className="px-2.5 py-3">
                  <b className="block">{c.name}</b>
                  <Tag cat={c.cat} className="mt-1 py-0.5" />
                </td>
                <td className="px-2.5 py-3">{c.coach}</td>
                <td className="px-2.5 py-3">
                  {c.day} {c.time}
                </td>
                <td className="px-2.5 py-3 text-right tabular-nums">
                  {taken(s, c.id)}/{c.cap}
                </td>
                <td className="px-2.5 py-3 text-right tabular-nums">{rp(c.price)}</td>
                <td className="px-2.5 py-3">
                  <div className="flex justify-end gap-1.5">
                    <Btn
                      variant="ghost"
                      size="sm"
                      aria-label={`Edit ${c.name}`}
                      onClick={() => setEditing(c.id)}
                    >
                      Edit
                    </Btn>
                    <Btn
                      variant="danger"
                      size="sm"
                      aria-label={confirmDel === c.id ? `Yakin hapus ${c.name}?` : `Hapus ${c.name}`}
                      onBlur={() => setConfirmDel((d) => (d === c.id ? null : d))}
                      onClick={() => {
                        if (confirmDel !== c.id) return setConfirmDel(c.id);
                        removeClass(c.id);
                        setConfirmDel(null);
                        if (editing === c.id) close();
                        toast("Kelas dihapus");
                      }}
                    >
                      {confirmDel === c.id ? "Yakin hapus?" : "Hapus"}
                    </Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function ClassForm({ initial, onClose }: { initial: FitClass | undefined; onClose: () => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [cat, setCat] = useState<Cat>(initial?.cat ?? "Yoga");
  const [coach, setCoach] = useState(initial?.coach ?? "");
  const [day, setDay] = useState<Day>(initial?.day ?? "Sen");
  const [time, setTime] = useState(initial?.time ?? "");
  const [dur, setDur] = useState(String(initial?.dur ?? 60));
  const [level, setLevel] = useState<Level>(initial?.level ?? "Pemula");
  const [cap, setCap] = useState(String(initial?.cap ?? 12));
  const [price, setPrice] = useState(String(initial?.price ?? 75000));
  const [desc, setDesc] = useState(initial?.desc ?? "");
  const [err, setErr] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = time.trim().replace(":", ".");
    const d = Number(dur);
    const k = Number(cap);
    const p = Number(price);
    if (!name.trim() || !coach.trim()) return setErr("Nama kelas dan coach wajib diisi.");
    if (!/^([01]\d|2[0-3])\.[0-5]\d$/.test(t)) return setErr("Jam ditulis seperti 18.00.");
    if (!Number.isInteger(d) || d < 15) return setErr("Durasi minimal 15 menit.");
    if (!Number.isInteger(k) || k < 1) return setErr("Kapasitas minimal 1.");
    if (!Number.isFinite(p) || p < 0) return setErr("Harga tidak boleh negatif.");
    saveClass({
      id: initial?.id ?? Date.now(),
      name: name.trim(),
      cat,
      coach: coach.trim(),
      day,
      time: t,
      dur: d,
      level,
      cap: k,
      price: Math.round(p),
      desc: desc.trim(),
      bring: initial?.bring ?? "Pakaian olahraga dan botol minum",
    });
    toast("Kelas disimpan");
    onClose();
  };

  const pick = "w-full justify-between rounded-2xl bg-background px-3.5 py-2.5 font-normal";

  return (
    <form onSubmit={submit} className={cn(CARD, "mb-4.5")} aria-label="Form kelas">
      <h2 className="mb-3.5 text-[22px] font-bold">{initial ? "Edit kelas" : "Kelas baru"}</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
        <div>
          <label htmlFor="c-name" className={LABEL}>Nama kelas</label>
          <input id="c-name" autoFocus required maxLength={60} className={FIELD} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <span className={LABEL}>Kategori</span>
          <Pick label="Kategori" value={cat} onChange={setCat} options={opts(CATS)} className={pick} />
        </div>
        <div>
          <label htmlFor="c-coach" className={LABEL}>Coach</label>
          <input id="c-coach" required maxLength={60} className={FIELD} value={coach} onChange={(e) => setCoach(e.target.value)} />
        </div>
        <div>
          <span className={LABEL}>Hari</span>
          <Pick label="Hari" value={day} onChange={setDay} options={opts(DAYS)} className={pick} />
        </div>
        <div>
          <label htmlFor="c-time" className={LABEL}>Jam (contoh 18.00)</label>
          <input id="c-time" required maxLength={5} className={FIELD} value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <div>
          <label htmlFor="c-dur" className={LABEL}>Durasi (menit)</label>
          <input id="c-dur" type="number" min={15} required className={FIELD} value={dur} onChange={(e) => setDur(e.target.value)} />
        </div>
        <div>
          <span className={LABEL}>Level</span>
          <Pick label="Level" value={level} onChange={setLevel} options={opts(LEVELS)} className={pick} />
        </div>
        <div>
          <label htmlFor="c-cap" className={LABEL}>Kapasitas</label>
          <input id="c-cap" type="number" min={1} required className={FIELD} value={cap} onChange={(e) => setCap(e.target.value)} />
        </div>
        <div>
          <label htmlFor="c-price" className={LABEL}>Harga (Rp)</label>
          <input id="c-price" type="number" min={0} step={1000} required className={FIELD} value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="c-desc" className={LABEL}>Deskripsi singkat</label>
        <input id="c-desc" maxLength={240} className={FIELD} value={desc} onChange={(e) => setDesc(e.target.value)} />
      </div>
      <p role="alert" className="mt-2 min-h-5 font-bold text-bad">{err}</p>
      <div className="mt-2 flex gap-3">
        <Btn type="submit">Simpan</Btn>
        <Btn variant="ghost" onClick={onClose}>Batal</Btn>
      </div>
    </form>
  );
}
