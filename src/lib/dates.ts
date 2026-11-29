export const dayKey = (d: Date, tz: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
export const validTz = (tz: unknown): string => {
  if (typeof tz !== "string") return "UTC";
  try { dayKey(new Date(), tz); return tz; } catch { return "UTC"; }
};
export const todayKey = (tz: string) => dayKey(new Date(), validTz(tz));
const ms = (k: string) => Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
export const addDays = (k: string, n: number) => new Date(ms(k) + n * 864e5).toISOString().slice(0, 10);
export const diffDays = (a: string, b: string) => Math.round((ms(b) - ms(a)) / 864e5);
export const weekday = (k: string) => (new Date(ms(k)).getUTCDay() + 6) % 7; // Mon = 0
export const fmtDate = (k: string) => new Date(ms(k)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
