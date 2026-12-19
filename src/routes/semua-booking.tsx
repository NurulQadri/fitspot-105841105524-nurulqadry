import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";

import { AppShell, type Ctx } from "@/components/fitspot/AppShell";
import { Btn, CARD, Chip, Empty, PageHead, StatusPill } from "@/components/fitspot/ui";
import { fdate, findClass, pendingCount, rp, STATUSES, userName } from "@/lib/fitspot";
import { pageHead } from "@/lib/head";
import { changeBookingStatus, confirmAll } from "@/lib/store";
import { cn } from "@/lib/utils";

const searchSchema = z.object({ status: z.string().optional(), q: z.string().optional() });

export const Route = createFileRoute("/semua-booking")({
  validateSearch: searchSchema,
  head: () => pageHead("Semua booking", "Konfirmasi atau batalkan booking client FitSpot."),
  component: () => <AppShell allow="admin">{(ctx) => <All {...ctx} />}</AppShell>,
});

function All({ s }: Ctx) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const patch = (p: Partial<z.infer<typeof searchSchema>>) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...p }), replace: true });

  const status = STATUSES.find((x) => x === search.status) ?? null;
  const q = (search.q ?? "").toLowerCase();
  const pc = pendingCount(s);
  const list = s.bookings
    .filter((b) => {
      const text = `${userName(s, b.email)} ${b.email} ${findClass(s, b.classId)?.name ?? ""}`;
      return (!status || b.status === status) && (!q || text.toLowerCase().includes(q));
    })
    .sort((a, b) => b.at.localeCompare(a.at));

  return (
    <>
      <PageHead
        title="Semua booking"
        desc="Konfirmasi booking yang masuk atau batalkan bila perlu."
        action={
          pc > 0 ? (
            <Btn
              onClick={() => {
                confirmAll();
                toast(`${pc} booking dikonfirmasi`);
              }}
            >
              Konfirmasi semua ({pc})
            </Btn>
          ) : null
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <Chip pressed={!status} onClick={() => patch({ status: undefined })}>
          Semua
        </Chip>
        {STATUSES.map((k) => (
          <Chip key={k} pressed={status === k} onClick={() => patch({ status: k })}>
            {k}
          </Chip>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <input
          type="search"
          aria-label="Cari booking"
          placeholder="Cari nama, email, atau kelas"
          maxLength={60}
          value={search.q ?? ""}
          onChange={(e) => patch({ q: e.target.value || undefined })}
          className="w-full max-w-[300px] rounded-full border-2 border-border bg-card px-4.5 py-2 placeholder:text-muted-foreground"
        />
        <span className="ml-auto font-bold text-muted-foreground">{list.length} booking</span>
      </div>

      {list.length === 0 ? (
        <Empty title="Tidak ada booking">Belum ada data untuk filter ini.</Empty>
      ) : (
        <div className={cn(CARD, "overflow-x-auto")}>
          <table className="w-full min-w-[680px] border-collapse">
            <thead>
              <tr className="text-left text-xs tracking-wider text-muted-foreground uppercase">
                <th className="px-2.5 py-2">Client</th>
                <th className="px-2.5 py-2">Kelas</th>
                <th className="px-2.5 py-2">Tanggal</th>
                <th className="px-2.5 py-2">Pembayaran</th>
                <th className="px-2.5 py-2">Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((b) => {
                const who = userName(s, b.email);
                return (
                  <tr key={b.id} className="border-t border-border">
                    <td className="px-2.5 py-3">
                      <b className="block">{who}</b>
                      <span className="text-sm text-muted-foreground">{b.email}</span>
                    </td>
                    <td className="px-2.5 py-3">{findClass(s, b.classId)?.name ?? "-"}</td>
                    <td className="px-2.5 py-3 whitespace-nowrap">{fdate(b.at)}</td>
                    <td className="px-2.5 py-3">
                      {b.pay}
                      <span className="block text-sm text-muted-foreground">{rp(b.total)}</span>
                    </td>
                    <td className="px-2.5 py-3">
                      <StatusPill status={b.status} />
                    </td>
                    <td className="px-2.5 py-3">
                      <div className="flex justify-end gap-1.5">
                        {b.status === "Menunggu" ? (
                          <Btn
                            size="sm"
                            aria-label={`Konfirmasi booking ${who}`}
                            onClick={() => {
                              changeBookingStatus(b.id, "Dikonfirmasi");
                              toast("Booking dikonfirmasi");
                            }}
                          >
                            Konfirmasi
                          </Btn>
                        ) : null}
                        {b.status !== "Dibatalkan" ? (
                          <Btn
                            variant="danger"
                            size="sm"
                            aria-label={`Batalkan booking ${who}`}
                            onClick={() => {
                              changeBookingStatus(b.id, "Dibatalkan");
                              toast("Booking dibatalkan");
                            }}
                          >
                            Batalkan
                          </Btn>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
