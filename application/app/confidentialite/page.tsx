import { LegalPage } from "@/components/LegalPage";
import { getSettings } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Confidentialité · SD Beauty Glam" };

export default async function Page() {
  const s = await getSettings();
  const email = s.contact_email || process.env.CONTACT_EMAIL || "";
  const contact = email ? <a href={`mailto:${email}`}>{email}</a> : "Instagram @sdbeauty.glam";
  return (
    <LegalPage eyebrow="Vos données" title="Politique de confidentialité">
      <p>SD Beauty Glam (Fatima Said, Rennes) est responsable des données collectées sur ce site. Elles servent uniquement à gérer vos rendez-vous et ne sont jamais vendues.</p>

      <h2>Ce qui est collecté</h2>
      <ul>
        <li>Prénom, téléphone, email et Instagram (facultatif) ;</li>
        <li>les détails de vos rendez-vous : prestation, date, notes, photo d’inspiration si vous en ajoutez une ;</li>
        <li>vos paiements et votre carte de fidélité, cartes cadeaux et parrainages.</li>
      </ul>

      <h2>Pourquoi</h2>
      <p>Pour réserver et confirmer vos rendez-vous, vous envoyer la confirmation, le rappel de la veille et votre reçu, et faire fonctionner la carte de fidélité. Base légale : l’exécution de votre réservation et, pour les messages de relance, l’intérêt légitime de SD Beauty Glam (vous pouvez vous y opposer à tout moment).</p>

      <h2>Combien de temps</h2>
      <p>3 ans après votre dernier rendez-vous, puis suppression. Les éléments de paiement sont conservés le temps imposé par la loi.</p>

      <h2>Qui y a accès</h2>
      <p>Seulement SD Beauty Glam, et les prestataires techniques qui font tourner le site : DNQ INFLUENCE FZ-LLC (maintenance), Vercel (hébergement), Neon (base de données) et Resend (envoi des emails). Certains sont situés hors de l’Union européenne ; les transferts sont encadrés par les clauses contractuelles types de la Commission européenne.</p>

      <h2>Cookies</h2>
      <p>Aucun cookie publicitaire ni de mesure d’audience. Seuls des cookies techniques sont utilisés (connexion à l’espace gérante) et votre navigateur garde quelques préférences d’affichage.</p>

      <h2>Vos droits</h2>
      <p>Vous pouvez demander l’accès, la correction ou la suppression de vos données, ou vous opposer aux messages de relance, en écrivant à {contact}. Vous pouvez aussi saisir la CNIL (<a href="https://www.cnil.fr" target="_blank" rel="noreferrer">cnil.fr</a>).</p>
    </LegalPage>
  );
}
