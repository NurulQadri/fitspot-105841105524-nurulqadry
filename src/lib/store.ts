import { useSyncExternalStore } from "react";

import {
  bookClass,
  confirmAllPending,
  deleteClass,
  seed,
  setBookingStatus,
  type AppState,
  type BookResult,
  type FitClass,
  type Status,
  type ThemeMode,
  type User,
} from "./fitspot";

// Demo data lives in this browser only. The key is also read by the theme script in __root.tsx.
export const STORAGE_KEY = "fitspot-v1";

let state: AppState | null = null;
const listeners = new Set<() => void>();

function read(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<AppState> | null;
      if (p && Array.isArray(p.users) && Array.isArray(p.classes) && Array.isArray(p.bookings)) {
        return {
          users: p.users,
          classes: p.classes,
          bookings: p.bookings,
          favs: p.favs ?? {},
          theme: p.theme ?? "auto",
          session: p.session ?? null,
        };
      }
    }
  } catch {
    // Unreadable storage falls back to the sample data.
  }
  return seed();
}

function getSnapshot(): AppState {
  if (state === null) state = read();
  return state;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function commit(next: AppState) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode: keep working in memory.
  }
  listeners.forEach((l) => l());
}

function update(fn: (s: AppState) => AppState) {
  commit(fn(getSnapshot()));
}

/** null until the browser has loaded the saved data (and always null on the server). */
export function useApp(): AppState | null {
  return useSyncExternalStore<AppState | null>(subscribe, getSnapshot, () => null);
}

export function login(email: string, pass: string): User | null {
  const e = email.trim().toLowerCase();
  const u = getSnapshot().users.find((x) => x.email === e && x.pass === pass) ?? null;
  if (u) update((s) => ({ ...s, session: u.email }));
  return u;
}

export function register(name: string, email: string, pass: string): string | null {
  const e = email.trim().toLowerCase();
  const n = name.trim();
  if (!n) return "Isi nama kamu dulu.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return "Format email belum benar.";
  if (pass.length < 6) return "Kata sandi minimal 6 karakter.";
  if (getSnapshot().users.some((x) => x.email === e)) return "Email sudah terdaftar. Coba masuk.";
  update((s) => ({
    ...s,
    users: [...s.users, { email: e, pass, name: n.slice(0, 60), role: "client" }],
    session: e,
  }));
  return null;
}

export function logout() {
  update((s) => ({ ...s, session: null }));
}

export function setTheme(theme: ThemeMode) {
  update((s) => ({ ...s, theme }));
}

export function renameUser(email: string, name: string) {
  const n = name.trim().slice(0, 60);
  if (!n) return;
  update((s) => ({ ...s, users: s.users.map((u) => (u.email === email ? { ...u, name: n } : u)) }));
}

/** Returns true when the class is now a favourite. */
export function toggleFav(email: string, classId: number): boolean {
  const cur = getSnapshot().favs[email] ?? [];
  const on = !cur.includes(classId);
  update((s) => ({
    ...s,
    favs: { ...s.favs, [email]: on ? [...cur, classId] : cur.filter((i) => i !== classId) },
  }));
  return on;
}

export function book(email: string, classId: number, pay: string, promoCode: string): BookResult {
  const r = bookClass(getSnapshot(), email, classId, pay, promoCode, new Date());
  if (r.ok) commit(r.state);
  return r;
}

export function changeBookingStatus(id: number, status: Status) {
  update((s) => setBookingStatus(s, id, status));
}

export function confirmAll() {
  update(confirmAllPending);
}

export function saveClass(c: FitClass) {
  update((s) => ({
    ...s,
    classes: s.classes.some((x) => x.id === c.id)
      ? s.classes.map((x) => (x.id === c.id ? c : x))
      : [...s.classes, c],
  }));
}

export function removeClass(id: number) {
  update((s) => deleteClass(s, id));
}
