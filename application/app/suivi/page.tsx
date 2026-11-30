import { isSuivi } from "@/lib/auth";
import { SuiviApp } from "@/components/SuiviApp";

export const dynamic = "force-dynamic";
export const metadata = { title: "Suivi · SD Beauty Glam", robots: { index: false, follow: false } };

export default function Page() {
  return <SuiviApp initiallyAuthed={isSuivi()} />;
}
