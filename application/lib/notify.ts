import type { Booking } from "./store";
import { SERVICES } from "./catalog";
import { hour, longDate } from "./dates";

const esc = (s: string) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

// Email à la gérante à chaque nouvelle réservation (si RESEND_API_KEY + NOTIFY_EMAIL sont définis)
export async function notifyNewBooking(b: Booking, ref?: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!key || !to) return;
  const services = b.services.map((id) => SERVICES.find((s) => s.id === id)?.name || id).join(" + ");
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "SD Beauty Glam <onboarding@resend.dev>",
        to: [to],
        subject: `💅 Nouvelle réservation · ${b.client_name} · ${longDate(b.date)} ${hour(b.time)}`,
        html: `<div style="font-family:Helvetica,Arial,sans-serif;color:#2a1220;font-size:15px;line-height:1.6">
<p style="font-size:18px"><b>${esc(b.client_name)}</b> a réservé le <b>${longDate(b.date)} à ${hour(b.time)}</b>.</p>
<p>${esc(services)}${b.shape ? `<br/>Forme ${esc(b.shape)}${b.length ? ` · ${esc(b.length)}` : ""}` : ""}<br/>Estimation : <b>${b.estimate} €</b></p>
<p>📞 ${esc(b.phone)}${b.instagram ? ` · @${esc(b.instagram)}` : ""}${b.email ? ` · ${esc(b.email)}` : ""}</p>
${b.notes ? `<p><i>« ${esc(b.notes)} »</i></p>` : ""}
${b.deposit === "due" ? `<p>⏳ Acompte attendu avec le motif <b>${esc(ref || "")}</b>. Dès que vous le recevez, appuyez sur « Acompte reçu » : la cliente reçoit sa confirmation automatiquement.</p>` : ""}
${site ? `<p><a href="${site}/admin" style="display:inline-block;background:#2a1220;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px">Ouvrir mon espace</a></p>` : ""}
</div>`,
      }),
    });
  } catch {
    /* la réservation reste enregistrée même si l'email échoue */
  }
}
