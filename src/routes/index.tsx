import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { homeFor } from "@/components/fitspot/AppShell";
import { Btn, CARD, FIELD, LABEL, Logo, ThemeButton } from "@/components/fitspot/ui";
import { currentUser, DEMO_ADMIN, DEMO_CLIENT } from "@/lib/fitspot";
import { pageHead } from "@/lib/head";
import { login, register, useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Booking kelas fitness",
      "Booking kelas yoga, HIIT, dance dan boxing di studio favoritmu. Pilih jadwal, kunci slot, tinggal datang.",
    ),
  component: Index,
});

function Index() {
  const s = useApp();
  const navigate = useNavigate();
  const role = s ? (currentUser(s)?.role ?? null) : null;
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const reg = mode === "register";

  useEffect(() => {
    if (role) void navigate({ to: homeFor(role), replace: true });
  }, [role, navigate]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (reg) {
      const problem = register(name, email, pass);
      if (problem) return setErr(problem);
      toast("Akun dibuat, selamat datang");
      return;
    }
    const u = login(email, pass);
    if (!u) return setErr("Email atau kata sandi salah.");
    toast(`Masuk sebagai ${u.name}`);
  };

  const demo = (d: { email: string; pass: string }) => {
    setEmail(d.email);
    setPass(d.pass);
    setErr("");
  };

  return (
    <div className="min-h-screen px-4">
      <header className="mx-auto flex max-w-[1040px] items-center justify-between gap-3 py-3">
        <Logo />
        {s ? <ThemeButton theme={s.theme} /> : null}
      </header>
      <main className="mx-auto grid max-w-[1040px] items-center gap-7 py-7 md:min-h-[calc(100vh-120px)] md:grid-cols-[1.1fr_1fr]">
        <section>
          <h1 className="text-[clamp(44px,9vw,84px)] leading-[.95] font-extrabold tracking-[-.045em]">
            Gerak dulu,{" "}
            <em className="inline-block -rotate-2 rounded-[.18em] bg-lime px-[.12em] text-lime-foreground not-italic">
              mikir
            </em>{" "}
            belakangan.
          </h1>
          <p className="mt-4.5 max-w-[40ch] text-lg text-muted-foreground">
            Booking kelas yoga, HIIT, dance dan boxing di studio favoritmu. Pilih jadwal, kunci
            slot, tinggal datang.
          </p>
        </section>

        <section className={CARD}>
          <h2 className="text-[28px] font-extrabold">
            {reg ? "Daftar jadi member" : "Masuk ke FitSpot"}
          </h2>
          <form onSubmit={submit} className="mt-3.5 grid gap-3.5">
            {reg ? (
              <div>
                <label htmlFor="f-name" className={LABEL}>
                  Nama
                </label>
                <input
                  id="f-name"
                  className={FIELD}
                  required
                  maxLength={60}
                  placeholder="Nama kamu"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            ) : null}
            <div>
              <label htmlFor="f-email" className={LABEL}>
                Email
              </label>
              <input
                id="f-email"
                type="email"
                className={FIELD}
                required
                maxLength={120}
                placeholder="kamu@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="f-pass" className={LABEL}>
                Kata sandi
              </label>
              <input
                id="f-pass"
                type="password"
                className={FIELD}
                required
                maxLength={72}
                placeholder="Minimal 6 karakter"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
              />
            </div>
            <p role="alert" className="min-h-5 font-bold text-bad">
              {err}
            </p>
            <div className="flex flex-wrap gap-3">
              <Btn type="submit" disabled={!s}>
                {reg ? "Daftar" : "Masuk"}
              </Btn>
              <Btn
                variant="ghost"
                onClick={() => {
                  setMode(reg ? "login" : "register");
                  setErr("");
                }}
              >
                {reg ? "Sudah punya akun" : "Buat akun client"}
              </Btn>
            </div>
          </form>

          {reg ? null : (
            <div className="mt-4 grid gap-2">
              <small className="font-bold text-muted-foreground">
                Akun demo, klik untuk mengisi otomatis
              </small>
              {[
                { title: "Admin", d: DEMO_ADMIN },
                { title: "Client", d: DEMO_CLIENT },
              ].map(({ title, d }) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => demo(d)}
                  className={cn(
                    "cursor-pointer rounded-2xl border-2 border-dashed border-border px-3.5 py-2.5 text-left wrap-anywhere hover:border-primary",
                  )}
                >
                  <b>{title}</b>
                  <small className="block text-muted-foreground">
                    {d.email} / {d.pass}
                  </small>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
