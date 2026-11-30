import Link from "next/link";
import { Header } from "./Header";

export function LegalPage({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="wrap legal" style={{ maxWidth: 760, paddingBlock: "40px 80px" }}>
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="display" style={{ fontSize: "clamp(2.2rem,6vw,3.2rem)", margin: "8px 0 28px" }}>{title}</h1>
        {children}
        <p className="muted small" style={{ marginTop: 40 }}><Link href="/">← Retour à l’accueil</Link></p>
      </main>
    </>
  );
}
