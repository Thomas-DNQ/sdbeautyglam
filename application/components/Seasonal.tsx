"use client";
import { usePathname } from "next/navigation";

// Flocons générés une fois (positions fixes : pas de différence serveur / navigateur)
const FLAKES = Array.from({ length: 48 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 97.13 + n * 13.7) + 1) / 2);
  return {
    left: Math.round(r(1) * 1000) / 10,
    size: 4 + Math.round(r(2) * 7),
    dur: 9 + Math.round(r(3) * 11),
    delay: -Math.round(r(4) * 22),
    drift: Math.round((r(5) - 0.5) * 80),
    star: i % 4 === 0,
  };
});

/** Neige légère du thème de Noël (désactivable dans l'espace gérante). Jamais sur l'espace pro. */
export function Snow() {
  const path = usePathname() || "/";
  if (/^\/(admin|suivi|facture)/.test(path)) return null;
  return (
    <div className="snow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={f.star ? "flake star" : "flake"}
          style={{ left: `${f.left}%`, width: f.star ? f.size + 8 : f.size, height: f.star ? f.size + 8 : f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, ["--drift" as string]: `${f.drift}px` }}
        />
      ))}
    </div>
  );
}
