import type { Business } from "./mock-data";

export type Slot = { time: string; taken: boolean };

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

/** Deterministic pseudo-random so the mockup shows the same "taken" slots on every visit. */
function fakeTaken(key: string): boolean {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 4 === 0;
}

export function isOpen(business: Business, date: Date): boolean {
  return business.hours[date.getDay()] !== null;
}

/**
 * Start times for a service on a given day.
 * Long services that don't fit in the day become a single drop-off slot at opening time.
 * `nowMinutes` hides past times when `date` is today.
 */
export function getSlots(
  business: Business,
  dateISO: string,
  durationMin: number,
  nowMinutes: number | null,
): Slot[] {
  const hours = business.hours[fromISODate(dateISO).getDay()];
  if (!hours) return [];

  const open = toMinutes(hours.open);
  const close = toMinutes(hours.close);
  const step = durationMin < 60 ? 30 : 60;
  const minStart = nowMinutes === null ? open : nowMinutes + 60; // at least 1 h notice

  const starts: number[] = [];
  for (let t = open; t + durationMin <= close; t += step) starts.push(t);
  if (starts.length === 0) starts.push(open); // drop-off

  return starts
    .filter((t) => t >= minStart)
    .map((t) => {
      const time = toHHMM(t);
      return { time, taken: fakeTaken(`${dateISO}-${time}`) };
    });
}
