"use client";
import { useState } from "react";

export type DepositData = { amount: number; info: string; holder?: string; iban?: string; wero?: string; ref?: string; deadline_label?: string };

function CopyRow({ label, value, big }: { label: string; value: string; big?: boolean }) {
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value.replace(/\s/g, label === "IBAN" ? " " : "")); } catch { /* ignore */ }
    setOk(true); setTimeout(() => setOk(false), 1600);
  };
  return (
    <div className="dep-row">
      <div><div className="dep-k">{label}</div><div className={big ? "dep-v big" : "dep-v"}>{value}</div></div>
      <button type="button" className="dep-copy" onClick={copy} aria-label={`Copier ${label}`}>{ok ? "Copié ✓" : "Copier"}</button>
    </div>
  );
}

/** Instructions d'acompte : Wero / virement, référence à indiquer et heure limite. */
export function DepositBox({ d }: { d: DepositData }) {
  const hasPay = !!(d.wero || d.iban);
  return (
    <div className="dep">
      <div className="dep-head">
        <div className="dep-amt">{d.amount} €</div>
        <div><b>Acompte pour valider le créneau</b><br /><small>{d.deadline_label ? <>À envoyer avant <b>{d.deadline_label}</b>. Il est déduit du prix.</> : "Il est déduit du prix de la prestation."}</small></div>
      </div>
      {hasPay ? (
        <div className="dep-body">
          {d.wero && <CopyRow label="Wero (numéro)" value={d.wero} />}
          {d.iban && <CopyRow label="IBAN" value={d.iban} />}
          {d.iban && d.holder && <div className="dep-row"><div><div className="dep-k">Titulaire</div><div className="dep-v">{d.holder}</div></div></div>}
          {d.ref && <CopyRow label="Motif à indiquer" value={d.ref} big />}
          <p className="dep-note">Sans acompte à l’heure indiquée, le créneau est libéré automatiquement.</p>
        </div>
      ) : (
        <div className="dep-body"><p className="dep-note" style={{ marginTop: 0 }}>{d.info}</p></div>
      )}
    </div>
  );
}
