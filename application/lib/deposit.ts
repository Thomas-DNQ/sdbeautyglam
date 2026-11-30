import { getSettings, listBookings, updateBooking, getClient, type Booking, type Settings } from "./store";
import { parisLabel, parisMs } from "./dates";
import { MAILS, sendMail } from "./mail";

/** Référence à mettre en motif du virement / Wero. */
export const depositRef = (id: string) => `SD-${id.replace(/[^a-z0-9]/gi, "").slice(-5).toUpperCase()}`;

/** Heure limite pour envoyer l'acompte : X h après la réservation, sans dépasser 2 h avant le RDV. */
export function depositDeadline(b: Pick<Booking, "created_at" | "date" | "time">, hours: number) {
  const byHold = new Date(b.created_at).getTime() + hours * 36e5;
  const beforeRdv = parisMs(b.date, b.time) - 2 * 36e5;
  return new Date(Math.max(new Date(b.created_at).getTime() + 36e5, Math.min(byHold, beforeRdv))).toISOString();
}

export type DepositInfo = { amount: number; info: string; holder: string; iban: string; wero: string; ref: string; deadline: string; deadline_label: string };

export function depositInfo(b: Booking, s: Settings): DepositInfo {
  const deadline = depositDeadline(b, s.deposit_hold_hours || 12);
  return { amount: s.deposit_amount, info: s.deposit_info, holder: s.deposit_holder, iban: s.deposit_iban, wero: s.deposit_wero, ref: depositRef(b.id), deadline, deadline_label: parisLabel(deadline) };
}

const g = globalThis as unknown as { __sdExpireAt?: number };

/** Libère les créneaux dont l'acompte n'est pas arrivé à temps (appelé à chaque visite, au plus toutes les 2 min). */
export async function expireUnpaidHolds(force = false) {
  if (!force && g.__sdExpireAt && Date.now() - g.__sdExpireAt < 120_000) return 0;
  g.__sdExpireAt = Date.now();
  const s = await getSettings();
  if (!(s.deposit_amount > 0)) return 0;
  const now = Date.now();
  let n = 0;
  for (const b of await listBookings()) {
    if (b.deposit !== "due" || (b.status !== "pending" && b.status !== "confirmed")) continue;
    if ((b.payments || []).length) continue;
    if (new Date(depositDeadline(b, s.deposit_hold_hours || 12)).getTime() > now) continue;
    if (parisMs(b.date, b.time) < now) continue; // RDV passé : on ne touche plus à rien
    const r = await updateBooking(b.id, { status: "cancelled", cancelled_by: "auto" });
    n++;
    const em = r?.email || (await getClient(b.phone))?.email;
    if (r && em) await sendMail({ ...MAILS.expired(r), to: em });
  }
  return n;
}
