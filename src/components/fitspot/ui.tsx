import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Heart, Moon, Sun, SunMoon } from "lucide-react";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Cat, Status, ThemeMode } from "@/lib/fitspot";
import { setTheme, toggleFav } from "@/lib/store";
import { cn } from "@/lib/utils";

export const TINT: Record<Cat, string> = {
  Yoga: "bg-t1",
  HIIT: "bg-t2",
  Dance: "bg-t3",
  Boxing: "bg-t4",
  Pilates: "bg-t6",
  Strength: "bg-t5",
};

export const CARD = "min-w-0 rounded-3xl border-2 border-border bg-card p-5";
export const FIELD =
  "w-full rounded-2xl border-2 border-border bg-background px-3.5 py-2.5 placeholder:text-muted-foreground";
export const LABEL = "mb-1 block text-[13px] font-bold";
export const META = "flex flex-wrap gap-x-3.5 gap-y-1 text-sm text-muted-foreground";

type Variant = "pop" | "ghost" | "danger";
type Size = "md" | "sm";

export function btnClass(opts: { variant?: Variant; size?: Size; block?: boolean } = {}) {
  const { variant = "pop", size = "md", block = false } = opts;
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full font-bold whitespace-nowrap transition-[transform,box-shadow,border-color] duration-100 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none",
    size === "sm" ? "px-3.5 py-1.5 text-[13px]" : "px-5 py-2.5",
    variant === "pop" &&
      "bg-lime text-lime-foreground shadow-pop enabled:hover:-translate-0.5 enabled:hover:shadow-pop-lg enabled:active:translate-0.5 enabled:active:shadow-pop-sm [a&]:hover:-translate-0.5 [a&]:hover:shadow-pop-lg",
    variant === "ghost" && "border-2 border-border bg-transparent hover:border-foreground",
    variant === "danger" && "bg-bad-soft text-bad",
    block && "w-full",
  );
}

export function Btn({
  variant,
  size,
  block,
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; block?: boolean }) {
  return (
    <button
      type={type}
      className={cn(
        btnClass({
          ...(variant ? { variant } : {}),
          ...(size ? { size } : {}),
          ...(block ? { block } : {}),
        }),
        className,
      )}
      {...props}
    />
  );
}

export function Tag({ cat, className }: { cat: Cat; className?: string }) {
  return (
    <span
      className={cn(
        "inline-block shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold tracking-wide uppercase",
        TINT[cat],
        className,
      )}
    >
      {cat}
    </span>
  );
}

const TONE = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
} as const;

export function Pill({ tone, children }: { tone: keyof typeof TONE; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap",
        TONE[tone],
      )}
    >
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: Status }) {
  const tone = status === "Dikonfirmasi" ? "ok" : status === "Menunggu" ? "warn" : "bad";
  return <Pill tone={tone}>{status}</Pill>;
}

export function Bar({
  value,
  max,
  label,
  className,
}: {
  value: number;
  max: number;
  label: string;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("h-2 overflow-hidden rounded-full bg-border", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500",
          pct >= 100 ? "bg-pink" : "bg-primary",
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={cn(CARD, "px-4 py-9 text-center text-muted-foreground")}>
      <b className="mb-1 block font-display text-[22px] text-foreground">{title}</b>
      {children}
    </div>
  );
}

export function PageHead({
  title,
  desc,
  action,
}: {
  title: string;
  desc?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[clamp(30px,6vw,46px)] font-extrabold">{title}</h1>
        {desc ? <p className="mt-1.5 max-w-[52ch] text-muted-foreground">{desc}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Chip({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 font-bold",
        pressed
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-muted-foreground hover:border-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function Pick<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: readonly { value: T; label: string }[];
  label: string;
  className?: string;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as T)}>
      <SelectTrigger
        aria-label={label}
        className={cn(
          "h-auto w-auto gap-2 rounded-full border-2 border-border bg-card px-4 py-2 text-[15px] font-bold shadow-none",
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-2xl border-2 border-border">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} className="rounded-xl text-[15px]">
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function FavButton({
  email,
  classId,
  on,
  className,
}: {
  email: string;
  classId: number;
  on: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Hapus dari favorit" : "Simpan ke favorit"}
      onClick={() =>
        toast(toggleFav(email, classId) ? "Disimpan ke favorit" : "Dihapus dari favorit")
      }
      className={cn(
        "cursor-pointer rounded-xl p-1.5 transition-transform hover:scale-120",
        on ? "text-pink" : "text-muted-foreground",
        className,
      )}
    >
      <Heart className="size-5" fill={on ? "currentColor" : "none"} />
    </button>
  );
}

const THEMES: Record<ThemeMode, { label: string; next: ThemeMode; Icon: typeof Sun }> = {
  auto: { label: "Otomatis", next: "light", Icon: SunMoon },
  light: { label: "Terang", next: "dark", Icon: Sun },
  dark: { label: "Gelap", next: "auto", Icon: Moon },
};

export function ThemeButton({ theme }: { theme: ThemeMode }) {
  const t = THEMES[theme];
  return (
    <Btn
      variant="ghost"
      size="sm"
      aria-label={`Ganti tema, sekarang ${t.label}`}
      onClick={() => {
        setTheme(t.next);
        toast(`Tema ${THEMES[t.next].label}`);
      }}
    >
      <t.Icon className="size-4" />
      {t.label}
    </Btn>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-[22px] font-extrabold tracking-tight">
      <span
        aria-hidden="true"
        className="inline-block size-6.5 -rotate-8 rounded-[9px_9px_9px_3px] bg-lime shadow-logo"
      />
      FitSpot
    </span>
  );
}
