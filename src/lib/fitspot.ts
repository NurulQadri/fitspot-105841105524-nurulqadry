// FitSpot domain data and rules. Pure functions only, so they can be tested without a browser.

export const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"] as const;
export type Day = (typeof DAYS)[number];

export const CATS = ["Yoga", "HIIT", "Dance", "Boxing", "Pilates", "Strength"] as const;
export type Cat = (typeof CATS)[number];

export const LEVELS = ["Pemula", "Menengah", "Semua level"] as const;
export type Level = (typeof LEVELS)[number];

export const STATUSES = ["Menunggu", "Dikonfirmasi", "Dibatalkan"] as const;
export type Status = (typeof STATUSES)[number];

export const PAYS = [
  { id: "qris", label: "QRIS", hint: "Scan dari m-banking atau e-wallet" },
  { id: "gopay", label: "GoPay", hint: "Bayar lewat aplikasi" },
  { id: "transfer", label: "Transfer bank", hint: "BCA, BRI, Mandiri" },
  { id: "studio", label: "Bayar di studio", hint: "Tunai atau kartu saat datang" },
] as const;
export type PayId = (typeof PAYS)[number]["id"];

export const PROMO_CODE = "GENZ10";
export const PROMO_RATE = 0.1;

export type Role = "admin" | "client";
export type ThemeMode = "auto" | "light" | "dark";

export interface User {
  email: string;
  pass: string;
  name: string;
  role: Role;
}

export interface FitClass {
  id: number;
  name: string;
  cat: Cat;
  coach: string;
  day: Day;
  time: string;
  dur: number;
  level: Level;
  cap: number;
  price: number;
  desc: string;
  bring: string;
}

export interface Booking {
  id: number;
  classId: number;
  email: string;
  status: Status;
  at: string;
  pay: string;
  total: number;
}

export interface AppState {
  users: User[];
  classes: FitClass[];
  bookings: Booking[];
  favs: Record<string, number[]>;
  theme: ThemeMode;
  session: string | null;
}

export const DEMO_ADMIN = { email: "admin@fitspot.id", pass: "admin123" };
export const DEMO_CLIENT = { email: "105841105524@student.unismuh.ac.id", pass: "687213" };

export function seed(): AppState {
  const classes: FitClass[] = [
    { id: 1, name: "Sunrise Flow", cat: "Yoga", coach: "Kak Maya", day: "Sen", time: "06.30", dur: 60, level: "Pemula", cap: 12, price: 65000, desc: "Yoga pagi yang pelan dan mengalir. Bangunkan badan, rapikan napas, mulai hari tanpa buru-buru.", bring: "Pakaian nyaman, handuk kecil, botol minum" },
    { id: 2, name: "Burn 45", cat: "HIIT", coach: "Coach Rio", day: "Sen", time: "18.00", dur: 45, level: "Menengah", cap: 15, price: 85000, desc: "Interval intens 45 menit: 40 detik gerak, 20 detik napas. Keringat dijamin, pikiran ruwet ikut menguap.", bring: "Sepatu olahraga, handuk, air minum 600 ml" },
    { id: 3, name: "K-Pop Cardio", cat: "Dance", coach: "Kak Sasha", day: "Sel", time: "19.00", dur: 60, level: "Semua level", cap: 20, price: 75000, desc: "Koreo lagu K-Pop yang lagi hits. Tidak perlu bisa menari, cukup ikut vibes-nya.", bring: "Sepatu ringan, botol minum" },
    { id: 4, name: "Jab Cross Club", cat: "Boxing", coach: "Coach Dimas", day: "Rab", time: "17.30", dur: 60, level: "Pemula", cap: 10, price: 95000, desc: "Dasar tinju: stance, jab, cross, dan footwork. Sasarannya pad, bukan orang.", bring: "Hand wrap (ada di studio), handuk" },
    { id: 5, name: "Core Reformer Mat", cat: "Pilates", coach: "Kak Lia", day: "Kam", time: "08.00", dur: 50, level: "Menengah", cap: 8, price: 90000, desc: "Pilates mat yang fokus ke core dan postur. Gerakannya kecil, efeknya terasa besar.", bring: "Kaus kaki grip, handuk" },
    { id: 6, name: "Iron Basics", cat: "Strength", coach: "Coach Rio", day: "Kam", time: "19.30", dur: 60, level: "Pemula", cap: 12, price: 80000, desc: "Belajar squat, deadlift, dan press dengan form yang benar sebelum menambah beban.", bring: "Sepatu datar, handuk, air minum" },
    { id: 7, name: "Midnight Yin", cat: "Yoga", coach: "Kak Maya", day: "Jum", time: "20.00", dur: 75, level: "Semua level", cap: 14, price: 70000, desc: "Yin yoga malam hari. Tahan pose lebih lama, lepaskan tegang setelah seharian.", bring: "Kaus kaki hangat, selimut kecil (opsional)" },
    { id: 8, name: "Afrobeat Party", cat: "Dance", coach: "Kak Sasha", day: "Sab", time: "09.00", dur: 60, level: "Semua level", cap: 6, price: 75000, desc: "Dance workout dengan musik Afrobeat. Energi tinggi, tanpa penilaian.", bring: "Sepatu ringan, handuk, semangat" },
  ];
  const me = DEMO_CLIENT.email;
  const raw: Array<[number, string, Status, string]> = [
    [1, me, "Dikonfirmasi", "2026-12-14T09:10:00"],
    [3, me, "Menunggu", "2026-12-17T20:45:00"],
    [2, "raka@mail.com", "Dikonfirmasi", "2026-12-15T11:00:00"],
    [4, "raka@mail.com", "Dibatalkan", "2026-12-16T14:20:00"],
    [8, "nabila@mail.com", "Dikonfirmasi", "2026-12-18T08:05:00"],
    [8, "raka@mail.com", "Dikonfirmasi", "2026-12-18T09:30:00"],
    [8, me, "Dikonfirmasi", "2026-12-18T10:15:00"],
    [8, "nabila@mail.com", "Menunggu", "2026-12-18T11:00:00"],
    [8, "raka@mail.com", "Dikonfirmasi", "2026-12-18T12:40:00"],
    [8, me, "Dikonfirmasi", "2026-12-18T13:25:00"],
    [5, "nabila@mail.com", "Dikonfirmasi", "2026-12-18T15:00:00"],
  ];
  const bookings: Booking[] = raw.map(([classId, email, status, at], i) => ({
    id: i + 1,
    classId,
    email,
    status,
    at,
    pay: PAYS[i % PAYS.length]?.label ?? "QRIS",
    total: classes.find((c) => c.id === classId)?.price ?? 0,
  }));
  return {
    users: [
      { ...DEMO_ADMIN, name: "Coach Admin", role: "admin" },
      { ...DEMO_CLIENT, name: "Member FitSpot", role: "client" },
      { email: "raka@mail.com", pass: "client123", name: "Raka Pratama", role: "client" },
      { email: "nabila@mail.com", pass: "client123", name: "Nabila Putri", role: "client" },
    ],
    classes,
    bookings,
    favs: { [me]: [3, 8] },
    theme: "auto",
    session: null,
  };
}

export function rp(n: number): string {
  return "Rp" + new Intl.NumberFormat("id-ID").format(n);
}

export function fdate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

export function currentUser(s: AppState): User | null {
  return s.users.find((u) => u.email === s.session) ?? null;
}

export function userName(s: AppState, email: string): string {
  return s.users.find((u) => u.email === email)?.name ?? email;
}

export function findClass(s: AppState, id: number): FitClass | undefined {
  return s.classes.find((c) => c.id === id);
}

/** Slots in use: every booking that is not cancelled holds a slot. */
export function taken(s: AppState, classId: number): number {
  return s.bookings.filter((b) => b.classId === classId && b.status !== "Dibatalkan").length;
}

export function pendingCount(s: AppState): number {
  return s.bookings.filter((b) => b.status === "Menunggu").length;
}

export function hasActiveBooking(s: AppState, email: string, classId: number): boolean {
  return s.bookings.some(
    (b) => b.classId === classId && b.email === email && b.status !== "Dibatalkan",
  );
}

export function isPromoValid(code: string): boolean {
  return code.trim().toUpperCase() === PROMO_CODE;
}

export function totalFor(price: number, promoCode: string): number {
  return isPromoValid(promoCode) ? Math.round(price * (1 - PROMO_RATE)) : price;
}

export type SortKey = "jadwal" | "harga" | "slot";

export function sortClasses(s: AppState, list: FitClass[], sort: SortKey): FitClass[] {
  const a = [...list];
  if (sort === "harga") a.sort((x, y) => x.price - y.price);
  else if (sort === "slot")
    a.sort((x, y) => y.cap - taken(s, y.id) - (x.cap - taken(s, x.id)));
  else
    a.sort(
      (x, y) => DAYS.indexOf(x.day) - DAYS.indexOf(y.day) || x.time.localeCompare(y.time),
    );
  return a;
}

export type BookResult =
  | { ok: true; state: AppState; booking: Booking }
  | { ok: false; error: string };

export function bookClass(
  s: AppState,
  email: string,
  classId: number,
  pay: string,
  promoCode: string,
  now: Date,
): BookResult {
  const c = findClass(s, classId);
  if (!c) return { ok: false, error: "Kelas tidak ditemukan" };
  if (taken(s, classId) >= c.cap) return { ok: false, error: "Kelas sudah penuh" };
  if (hasActiveBooking(s, email, classId))
    return { ok: false, error: "Kamu sudah booking kelas ini" };
  const booking: Booking = {
    id: now.getTime(),
    classId,
    email,
    status: "Menunggu",
    at: now.toISOString(),
    pay,
    total: totalFor(c.price, promoCode),
  };
  return { ok: true, state: { ...s, bookings: [...s.bookings, booking] }, booking };
}

export function setBookingStatus(s: AppState, id: number, status: Status): AppState {
  return { ...s, bookings: s.bookings.map((b) => (b.id === id ? { ...b, status } : b)) };
}

export function confirmAllPending(s: AppState): AppState {
  return {
    ...s,
    bookings: s.bookings.map((b) =>
      b.status === "Menunggu" ? { ...b, status: "Dikonfirmasi" as const } : b,
    ),
  };
}

/** Deleting a class also removes its bookings. */
export function deleteClass(s: AppState, id: number): AppState {
  return {
    ...s,
    classes: s.classes.filter((c) => c.id !== id),
    bookings: s.bookings.filter((b) => b.classId !== id),
  };
}

export function confirmedRevenue(s: AppState, email?: string): number {
  return s.bookings
    .filter((b) => b.status === "Dikonfirmasi" && (email === undefined || b.email === email))
    .reduce((sum, b) => sum + b.total, 0);
}

export const XP_LEVELS = [
  { name: "Newbie", min: 0 },
  { name: "Regular", min: 100 },
  { name: "Gym Rat", min: 300 },
  { name: "Legend", min: 600 },
] as const;

export function levelFor(xp: number) {
  let cur = 0;
  XP_LEVELS.forEach((l, i) => {
    if (xp >= l.min) cur = i;
  });
  const level = XP_LEVELS[cur] ?? XP_LEVELS[0];
  const next = XP_LEVELS[cur + 1] ?? null;
  const pct = next ? Math.round(((xp - level.min) / (next.min - level.min)) * 100) : 100;
  return { level, next, pct };
}

/** Confirmed class = 100 XP, waiting booking = 20 XP. */
export function xpFor(s: AppState, email: string): number {
  const mine = s.bookings.filter((b) => b.email === email);
  return (
    mine.filter((b) => b.status === "Dikonfirmasi").length * 100 +
    mine.filter((b) => b.status === "Menunggu").length * 20
  );
}

export function badgesFor(s: AppState, email: string) {
  const act = s.bookings.filter((b) => b.email === email && b.status !== "Dibatalkan");
  const classes = act.map((b) => findClass(s, b.classId)).filter((c) => c !== undefined);
  const cats = new Set(classes.map((c) => c.cat));
  return [
    { name: "First Sweat", hint: "Booking pertama", on: act.length >= 1 },
    { name: "Squad Goals", hint: "3 booking aktif", on: act.length >= 3 },
    { name: "Explorer", hint: "Coba 3 kategori kelas", on: cats.size >= 3 },
    { name: "Early Bird", hint: "Ikut kelas sebelum jam 8", on: classes.some((c) => c.time < "08.00") },
  ];
}
