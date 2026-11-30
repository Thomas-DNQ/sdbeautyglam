"use client";
import { useEffect, useState } from "react";
import { longDate, hour } from "@/lib/dates";
import type { SuiviMonth } from "@/lib/suivi";

type Data = { commission: number; free_until: string; months: SuiviMonth[]; total_bookings: number };
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const label = (m: string) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;
const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

export function SuiviApp({ initiallyAuthed }: { initiallyAuthed: boolean }) {
  const [authed, setAuthed] = useState(initiallyAuthed);
  const [pw, setPw] = useState(""); const [err, setErr] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const load = async () => { const r = await fetch("/api/suivi"); if (r.status === 401) { setAuthed(false); return; } setData(await r.json()); };
  useEffect(() => { if (authed) load(); }, [authed]);

  if (!authed) return (
    <main className="wrap" style={{ maxWidth: 420, paddingBlock: 80 }}>
      <div className="eyebrow">Accès privé</div>
      <h1 className="display" style={{ fontSize: "2.4rem" }}>Suivi des réservations</h1>
      <form onSubmit={async (e) => { e.preventDefault(); setErr(""); const r = await fetch("/api/suivi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) }); if (r.ok) setAuthed(true); else setErr((await r.json()).error || "Erreur"); }}>
        <div className="field"><label htmlFor="pw">Mot de passe</label><input id="pw" className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus /></div>
        {err && <p className="err">{err}</p>}
        <button className="btn">Entrer</button>
      </form>
    </main>
  );
  if (!data) return <main className="wrap" style={{ paddingBlock: 80 }}><div className="skeleton" style={{ height: 300 }} /></main>;

  const nowM = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date()).slice(0, 7);
  const cur = data.months.find((m) => m.month === nowM);
  const totalDue = data.months.reduce((s, m) => s + m.amount, 0);
  return (
    <main className="wrap" style={{ maxWidth: 860, paddingBlock: 48 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
        <div><div className="eyebrow">SD Beauty Glam · suivi</div><h1 className="display" style={{ fontSize: "2.4rem", margin: "6px 0 0" }}>Commissions</h1></div>
        <button className="btn ghost sm" onClick={async () => { await fetch("/api/suivi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) }); setAuthed(false); }}>Se déconnecter</button>
      </div>
      <p className="muted small">{eur(data.commission)} par rendez-vous honoré (réservé sur le site, non annulé, heure passée). Offert jusqu’au {longDate(data.free_until)} inclus.</p>

      <div className="stats" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12, margin: "20px 0 28px" }}>
        <div className="panel"><div className="eyebrow">Ce mois-ci</div><div className="h3 num" style={{ fontSize: "2rem" }}>{cur ? cur.honored : 0}</div><div className="muted small">RDV honorés · {cur ? cur.upcoming : 0} à venir</div></div>
        <div className="panel"><div className="eyebrow">À facturer ce mois</div><div className="h3 num" style={{ fontSize: "2rem" }}>{eur(cur ? cur.amount : 0)}</div><div className="muted small">{cur ? cur.billable : 0} RDV facturables</div></div>
        <div className="panel"><div className="eyebrow">Depuis le début</div><div className="h3 num" style={{ fontSize: "2rem" }}>{eur(totalDue)}</div><div className="muted small">{data.total_bookings} réservations au total</div></div>
      </div>

      {!data.months.length && <p className="muted">Aucune réservation pour l’instant.</p>}
      {data.months.map((m) => (
        <div key={m.month} className="panel" style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div><b style={{ textTransform: "capitalize", fontSize: "1.1rem" }}>{label(m.month)}</b><div className="muted small">{m.honored} honorés · {m.billable} facturables · {m.upcoming} à venir · {m.cancelled} annulés{m.late_cancel ? ` (dont ${m.late_cancel} après l’heure du RDV ⚠️)` : ""}</div></div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <b className="num" style={{ fontSize: "1.3rem" }}>{eur(m.amount)}</b>
              <button className="btn ghost sm" onClick={() => setOpen(open === m.month ? null : m.month)}>{open === m.month ? "Masquer" : "Détail"}</button>
              <a className="btn sm" href={`/api/suivi?csv=${m.month}`}>CSV</a>
            </div>
          </div>
          {open === m.month && (
            <table className="table" style={{ marginTop: 12, width: "100%" }}>
              <thead><tr><th>Date</th><th>Cliente</th><th>Prestation</th><th>Facturable</th></tr></thead>
              <tbody>{m.rows.map((r) => <tr key={r.id}><td>{longDate(r.date)} · {hour(r.time)}</td><td>{r.client}</td><td>{r.services}</td><td>{r.billable ? "Oui" : "Offert"}</td></tr>)}</tbody>
            </table>
          )}
        </div>
      ))}
    </main>
  );
}
