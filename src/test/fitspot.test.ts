import { describe, expect, it } from "vitest";

import {
  badgesFor,
  bookClass,
  DEMO_CLIENT,
  deleteClass,
  levelFor,
  seed,
  taken,
  totalFor,
} from "@/lib/fitspot";

const NOW = new Date("2026-12-19T03:00:00Z");

describe("FitSpot rules", () => {
  it("ships 8 classes, 4 users and 11 sample bookings", () => {
    const s = seed();
    expect([s.classes.length, s.users.length, s.bookings.length]).toEqual([8, 4, 11]);
  });

  it("GENZ10 takes 10% off, other codes take nothing", () => {
    expect(totalFor(75000, "genz10 ")).toBe(67500);
    expect(totalFor(75000, "GENZ20")).toBe(75000);
    expect(totalFor(75000, "")).toBe(75000);
  });

  it("a new booking waits for the admin and keeps the discounted total", () => {
    const r = bookClass(seed(), "raka@mail.com", 3, "GoPay", "GENZ10", NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.booking.status).toBe("Menunggu");
    expect(r.booking.total).toBe(67500);
    expect(taken(r.state, 3)).toBe(2);
  });

  it("refuses a full class and a second booking of the same class", () => {
    const s = seed();
    expect(bookClass(s, "baru@mail.com", 8, "QRIS", "", NOW).ok).toBe(false);
    expect(bookClass(s, DEMO_CLIENT.email, 3, "QRIS", "", NOW).ok).toBe(false);
  });

  it("cancelled bookings free their slot", () => {
    expect(taken(seed(), 4)).toBe(0);
  });

  it("deleting a class removes its bookings", () => {
    const s = deleteClass(seed(), 8);
    expect(s.bookings.some((b) => b.classId === 8)).toBe(false);
  });

  it("levels go Newbie, Regular, Gym Rat, Legend", () => {
    expect([0, 100, 300, 600].map((xp) => levelFor(xp).level.name)).toEqual([
      "Newbie",
      "Regular",
      "Gym Rat",
      "Legend",
    ]);
    expect(levelFor(99).level.name).toBe("Newbie");
  });

  it("gives the four badges by their rules", () => {
    const on = badgesFor(seed(), DEMO_CLIENT.email).map((b) => [b.name, b.on]);
    expect(on).toEqual([
      ["First Sweat", true],
      ["Squad Goals", true],
      ["Explorer", false],
      ["Early Bird", true],
    ]);
  });
});
