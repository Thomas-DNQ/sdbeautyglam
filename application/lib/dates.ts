const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const DAYS_SHORT = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MONTHS_SHORT = ["janv", "févr", "mars", "avr", "mai", "juin", "juil", "août", "sept", "oct", "nov", "déc"];

const parse = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); };

export const dayName = (iso: string) => DAYS[parse(iso).getUTCDay()];
export const dayShort = (iso: string) => DAYS_SHORT[parse(iso).getUTCDay()];
export const dayNum = (iso: string) => parse(iso).getUTCDate();
export const monthShort = (iso: string) => MONTHS_SHORT[parse(iso).getUTCMonth()];
export const longDate = (iso: string) => { const d = parse(iso); return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
export const hour = (t: string) => t.replace(":", "h");
export function addDays(iso: string, n: number) { const d = parse(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export const todayISO = () => new Date().toISOString().slice(0, 10);

/** Instant (ms) d'un créneau exprimé en heure de Paris, quel que soit le fuseau du serveur. */
export function parisMs(date: string, time: string) {
  const [y, m, d] = date.split("-").map(Number); const [h, mi] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(guess)).map((x) => [x.type, x.value]));
  const asParis = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return guess - (asParis - guess);
}
/** Date du jour à Paris (AAAA-MM-JJ). */
export const parisToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
/** Date + heure lisibles à Paris pour un instant ISO. */
export function parisLabel(iso: string) {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" }).format(d);
  const t = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }).format(d).replace(":", "h");
  return `${day} à ${t}`;
}
