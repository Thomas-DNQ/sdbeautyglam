import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isSuivi, suiviPassword, SUIVI_COOKIE, tokenFor } from "@/lib/auth";
import { suiviData } from "@/lib/suivi";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isSuivi()) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const data = await suiviData();
  const csv = new URL(req.url).searchParams.get("csv");
  if (csv) {
    const m = data.months.find((x) => x.month === csv);
    const lines = [["Date", "Heure", "Cliente", "Prestation", "Facturable"].join(";"), ...(m?.rows || []).map((r) => [r.date, r.time, r.client.replace(/;/g, ","), r.services.replace(/;/g, ","), r.billable ? "oui" : "non (mois offert)"].join(";"))];
    lines.push("", `RDV honorés;${m?.honored || 0}`, `RDV facturables;${m?.billable || 0}`, `Commission;${(m?.amount || 0).toFixed(2).replace(".", ",")} €`);
    return new Response("﻿" + lines.join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="sd-beauty-glam-${csv}.csv"` } });
  }
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (body.action === "logout") { cookies().delete(SUIVI_COOKIE); return NextResponse.json({ ok: true }); }
  const pw = suiviPassword();
  if (!pw || body.password !== pw) return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
  cookies().set(SUIVI_COOKIE, tokenFor("suivi::" + pw), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 90 });
  return NextResponse.json({ ok: true });
}
