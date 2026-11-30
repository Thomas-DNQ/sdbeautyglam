import { listBookings, type Booking } from "./store";
import { parisMs } from "./dates";
import { SERVICES } from "./catalog";

export const COMMISSION = Number(process.env.COMMISSION_EUR || 1.5);
export const FREE_UNTIL = process.env.FREE_UNTIL || "2026-12-31"; // dernier jour du mois offert (inclus)

export type SuiviRow = { id: string; date: string; time: string; client: string; services: string; status: string; billable: boolean };
export type SuiviMonth = { month: string; honored: number; billable: number; amount: number; upcoming: number; cancelled: number; late_cancel: number; rows: SuiviRow[] };

/** Un RDV « honoré » = réservé via le site, ni annulé, et dont l'heure est passée. */
export async function suiviData() {
  const now = Date.now();
  const all = await listBookings();
  const months = new Map<string, SuiviMonth>();
  const get = (m: string) => { if (!months.has(m)) months.set(m, { month: m, honored: 0, billable: 0, amount: 0, upcoming: 0, cancelled: 0, late_cancel: 0, rows: [] }); return months.get(m)!; };
  for (const b of all as Booking[]) {
    const m = get(b.date.slice(0, 7));
    if (b.status === "cancelled") { m.cancelled++; if (b.cancelled_at && new Date(b.cancelled_at).getTime() > parisMs(b.date, b.time)) m.late_cancel++; continue; }
    if (parisMs(b.date, b.time) > now) { m.upcoming++; continue; }
    const billable = b.date > FREE_UNTIL;
    m.honored++; if (billable) m.billable++;
    m.rows.push({ id: b.id, date: b.date, time: b.time, client: b.client_name, services: b.services.map((s) => SERVICES.find((x) => x.id === s)?.name || s).join(" + "), status: b.status, billable });
  }
  const list = [...months.values()].sort((a, b) => b.month.localeCompare(a.month));
  for (const m of list) { m.amount = Math.round(m.billable * COMMISSION * 100) / 100; m.rows.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)); }
  return { commission: COMMISSION, free_until: FREE_UNTIL, months: list, total_bookings: all.length };
}
