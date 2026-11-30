import { LegalPage } from "@/components/LegalPage";
import { getSettings } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mentions légales · SD Beauty Glam" };

export default async function Page() {
  const s = await getSettings();
  const email = s.contact_email || process.env.CONTACT_EMAIL || "";
  return (
    <LegalPage eyebrow="Informations" title="Mentions légales">
      <h2>Éditrice du site</h2>
      <p><b>SD Beauty Glam</b>, prothésiste ongulaire à Rennes (35).<br />
        Responsable de la publication : Fatima Said.<br />
        {s.siret ? <>SIRET : {s.siret}<br /></> : null}
        {s.address ? <>Adresse : {s.address}<br /></> : null}
        Contact : {email ? <a href={`mailto:${email}`}>{email}</a> : "via Instagram @sdbeauty.glam"}</p>

      <h2>Conception et maintenance</h2>
      <p>DNQ INFLUENCE FZ-LLC, Compass Building, Al Shohada Road, Al Hamra Industrial Zone-FZ, Ras Al Khaimah, Émirats arabes unis.</p>

      <h2>Hébergement</h2>
      <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis · <a href="https://vercel.com" target="_blank" rel="noreferrer">vercel.com</a></p>

      <h2>Propriété intellectuelle</h2>
      <p>Les photos des réalisations, le logo et les textes appartiennent à SD Beauty Glam. Toute reproduction sans autorisation est interdite.</p>

      <h2>Réservations</h2>
      <p>Les tarifs affichés sont indicatifs et confirmés avant le rendez-vous. Un acompte peut être demandé pour bloquer le créneau ; il est déduit du prix de la prestation. Annulation ou report gratuits jusqu’à 48 h avant le rendez-vous depuis le lien reçu à la réservation. En cas d’annulation tardive ou d’absence, l’acompte reste acquis.</p>

      <h2>Données personnelles</h2>
      <p>Voir la <a href="/confidentialite">politique de confidentialité</a>.</p>
    </LegalPage>
  );
}
