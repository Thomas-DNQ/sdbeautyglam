import { cookies } from "next/headers";
import crypto from "crypto";
import { DEMO } from "./store";

export const ADMIN_COOKIE = "sd_admin";

export function adminPassword() {
  return process.env.ADMIN_PASSWORD || (DEMO ? "demo" : "");
}

export function tokenFor(pw: string) {
  return crypto.createHash("sha256").update("sdbeautyglam::" + pw).digest("hex");
}

export function isAdmin() {
  const pw = adminPassword();
  if (!pw) return false;
  const c = cookies().get(ADMIN_COOKIE)?.value;
  return !!c && c === tokenFor(pw);
}

// ─── Accès « suivi » (Thomas) : séparé de l'espace gérante ───
export const SUIVI_COOKIE = "sd_suivi";
export function suiviPassword() {
  return process.env.SUIVI_PASSWORD || (DEMO ? "suivi" : "");
}
export function isSuivi() {
  const pw = suiviPassword();
  if (!pw) return false;
  const c = cookies().get(SUIVI_COOKIE)?.value;
  return !!c && c === tokenFor("suivi::" + pw);
}
