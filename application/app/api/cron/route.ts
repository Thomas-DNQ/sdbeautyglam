import { NextResponse } from "next/server";
import { runAutomations } from "@/lib/billing";
import { expireUnpaidHolds } from "@/lib/deposit";
import { ensureSlots } from "@/lib/store";

export const dynamic = "force-dynamic";

// Appelé chaque matin par Vercel Cron (voir vercel.json). Protégé par CRON_SECRET.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const expired = await expireUnpaidHolds(true);
  await ensureSlots();
  return NextResponse.json({ ...(await runAutomations()), expired });
}
