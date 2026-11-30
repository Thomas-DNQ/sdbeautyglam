import { NextResponse } from "next/server";
import { ensureSlots, listSlots } from "@/lib/store";
import { MIN_NOTICE_HOURS } from "@/lib/catalog";
import { expireUnpaidHolds } from "@/lib/deposit";
import { parisMs, parisToday } from "@/lib/dates";

export const dynamic = "force-dynamic";

export async function GET() {
  await Promise.all([expireUnpaidHolds(), ensureSlots()]);
  const today = parisToday();
  const slots = await listSlots(today);
  return NextResponse.json({ slots: slots.filter((s) => !s.taken && parisMs(s.date, s.time) - Date.now() >= MIN_NOTICE_HOURS * 36e5).map(({ id, date, time, flash }) => ({ id, date, time, flash })) });
}
