import Link from "next/link";
import { Header } from "./Header";
import { ShapeIcon } from "./ShapeIcon";
import { DesignGallery, FlashNudge, RevealOnScroll, WelcomePopup } from "./Interactive";
import { BIRTHDAY_PERCENT, BRAND, GIFT_AMOUNTS, DUO_DISCOUNT, FEATURES, MIN_NOTICE_HOURS, LENGTHS, LOYALTY, PACKS, POLICIES, priceLabel, SERVICES, SHAPES } from "@/lib/catalog";
import { ensureSlots, getSettings, listPromos, listReviews, listSlots } from "@/lib/store";
import { hour, longDate, todayISO, parisMs } from "@/lib/dates";

const GALLERY = ["p06", "p02", "p04", "p07", "p01", "p03", "p08", "p05", "p09"];

export async function loadHome() {
  try {
    const today = todayISO();
    await ensureSlots();
    const [slots, promos, reviews, settings] = await Promise.all([listSlots(today), listPromos(), listReviews(true), getSettings()]);
    const free = slots.filter((s) => !s.taken && parisMs(s.date, s.time) - Date.now() >= MIN_NOTICE_HOURS * 36e5);
    const publicPromos = promos.filter((p) => FEATURES.promo && p.active && p.public && (!p.ends || p.ends >= today) && (!p.max_uses || p.uses < p.max_uses));
    const popupPromo = FEATURES.promo && settings.popup_code ? promos.find((p) => p.code === settings.popup_code && p.active) : undefined;
    return { free, flash: free.filter((s) => s.flash > 0), publicPromos, reviews, settings, popupPromo };
  } catch {
    return { free: [], flash: [], publicPromos: [], reviews: [], settings: null, popupPromo: undefined };
  }
}

export type HomeData = Awaited<ReturnType<typeof loadHome>>;

export function HomeView({ free, flash, publicPromos, reviews, settings, popupPromo }: HomeData) {
  const next = free[0];
  const weekEnd = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const freeThisWeek = free.filter((s) => s.date <= weekEnd).length;
  const avg = reviews.length ? (reviews.reduce((t, r) => t + r.rating, 0) / reviews.length).toFixed(1).replace(".", ",") : null;
  const noel = settings?.theme_noel !== false && !!settings;
  const parisDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
  const xmasLeft = Math.round((Date.UTC(+parisDay.slice(0, 4), 11, 25) - Date.UTC(+parisDay.slice(0, 4), +parisDay.slice(5, 7) - 1, +parisDay.slice(8, 10))) / 864e5);
  const announces = [
    noel ? "Noël chez SD : offrez une carte cadeau" : "",
    noel && xmasLeft > 0 ? "Pose des fêtes : réservez avant Noël, les créneaux partent vite" : "",
    settings?.banner,
    flash.length ? `Créneaux flash jusqu’à −${Math.max(...flash.map((f) => f.flash))} € cette semaine` : "",
    `Formule duo mains + pieds : −${DUO_DISCOUNT} €`,
    FEATURES.birthday ? `−${BIRTHDAY_PERCENT} % pendant votre mois d’anniversaire` : "Nouveau : brow lift dès 30 €",
    `Carte de fidélité : ${LOYALTY.goal} tampons = 30 € offerts`,
    "Cartes cadeaux disponibles",
  ].filter(Boolean) as string[];
  const groups = [
    { title: "Pose complète", items: SERVICES.filter((s) => s.cat === "mains"), extra: [{ name: "Taille L", price: "+5" }, { name: "Taille XL", price: "+10" }] },
    { title: "Pieds & pédicure", items: SERVICES.filter((s) => s.cat === "pieds"), extra: [] },
    { title: "Sourcils", items: SERVICES.filter((s) => s.cat === "regard"), extra: [] },
    { title: "Dépose", items: SERVICES.filter((s) => s.cat === "depose"), extra: [{ name: "Dépose + nouvelle pose", price: "+10" }] },
  ];

  return (
    <>
      <div className="announce" aria-label="Offres en cours">
        <div className="announce-track">
          {[...announces, ...announces].map((a, i) => <span key={i} aria-hidden={i >= announces.length}>{a}</span>)}
        </div>
      </div>
      <Header />
      <main>
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              {noel && <div className="noel-chip rise">✦ {xmasLeft > 1 ? `Plus que ${xmasLeft} jours avant Noël` : xmasLeft === 1 ? "C’est demain Noël" : "Joyeuses fêtes"} ✦</div>}
              <div className="eyebrow rise">{BRAND.tagline} · {BRAND.city}</div>
              <h1 className="display rise d1" style={{ marginTop: 18 }}>
                <span className="script">Vos ongles,</span>
                signés SD.
              </h1>
              <p className="lead rise d2"><em className="welcome">{BRAND.welcome}</em> Gel, gainage, nail art 3D, pédicure et brow lift dès 30 €. Choisissez votre modèle, envoyez votre inspiration, réservez en deux minutes.</p>
              <div className="hero-actions rise d3">
                <Link className="btn" href="/reserver">Réserver mon rendez-vous</Link>
                <a className="btn ghost" href="#modeles">Voir les modèles</a>
              </div>
              {next && (
                <div className="next-slot rise d4">
                  <span className="dot" />
                  <span>Prochain créneau : <b>{longDate(next.date)} à {hour(next.time)}</b>{freeThisWeek > 0 && freeThisWeek <= 4 ? ` · plus que ${freeThisWeek} cette semaine` : ""}</span>
                </div>
              )}
              <div className="trust rise d5">
                {avg && <div><b>{avg} ★</b>{reviews.length} avis clientes</div>}
                <div><b>Diplômée</b>prothésiste ongulaire</div>
                <div><b>24 h/24</b>réservation en ligne</div>
              </div>
            </div>
            <div className="hero-photos rise d2">
              <img className="p1" src="/gallery/p06.jpg" alt="Pose amande, effet pierre précieuse vert et doré, réalisée par SD Beauty Glam" />
              <img className="p2" src="/gallery/p04.jpg" alt="Ongles courts bordeaux à pois blancs" />
              {noel && (
                <div className="gift-wrap" aria-hidden="true">
                  <span className="rib-v" /><span className="rib-h" />
                  <svg className="bow" viewBox="0 0 120 80"><defs><linearGradient id="bw" x1="0" x2="1"><stop offset="0" stopColor="#f3dfa8" /><stop offset=".5" stopColor="#c9a35a" /><stop offset="1" stopColor="#e8cf96" /></linearGradient></defs>
                    <path d="M60 40 C40 5 8 8 12 30 C15 48 42 46 60 40Z" fill="url(#bw)" stroke="#9c7a35" strokeWidth="1.5" />
                    <path d="M60 40 C80 5 112 8 108 30 C105 48 78 46 60 40Z" fill="url(#bw)" stroke="#9c7a35" strokeWidth="1.5" />
                    <path d="M58 42 L44 76 L52 72 L58 78 L62 44Z M62 42 L76 76 L68 72 L62 78 L58 44Z" fill="url(#bw)" stroke="#9c7a35" strokeWidth="1.2" />
                    <ellipse cx="60" cy="40" rx="9" ry="8" fill="#c9a35a" stroke="#9c7a35" strokeWidth="1.5" /></svg>
                </div>
              )}
              <div className="stamp-badge"><span><b>{LOYALTY.goal}</b>tampons<br />= 30 € offerts</span></div>
            </div>
          </div>
        </section>

        <section className="section alt" id="offres">
          <div className="wrap">
            <div className="section-head reveal">
              <div><div className="eyebrow">En ce moment</div><h2 className="h2" style={{ marginTop: 8 }}>Les offres</h2></div>
              <p>Cumulables avec la carte de fidélité. Appliquées automatiquement à la réservation.</p>
            </div>
            <div className="offers">
              {noel && (
                <div className="offer-card dark noel-card reveal">
                  <div className="eyebrow noel-gold">Spécial fêtes</div>
                  <div className="big">Offrez des ongles signés SD</div>
                  <p className="grow" style={{ margin: 0, color: "var(--nude)" }}>Carte cadeau de {Math.min(...GIFT_AMOUNTS)} à {Math.max(...GIFT_AMOUNTS)} €, ou un pack avec crédit offert. Le cadeau qui fait plaisir à coup sûr.</p>
                  <Link className="btn sm noel-btn" href="/cadeau">Offrir une carte cadeau</Link>
                </div>
              )}
              {flash.length > 0 && (
                <div className="offer-card dark reveal">
                  <div className="eyebrow" style={{ color: "var(--nude)" }}>Créneaux flash</div>
                  <div className="big">−{Math.max(...flash.map((f) => f.flash))} €</div>
                  <p className="muted grow" style={{ margin: 0 }}>Des places à prix doux pour les plus flexibles.</p>
                  <div className="flash-list">
                    {flash.slice(0, 4).map((f) => <Link key={f.id} className="flash-pill" href={`/reserver?slot=${f.id}`}>{longDate(f.date).split(" ").slice(0, 2).join(" ")} · {hour(f.time)}</Link>)}
                  </div>
                </div>
              )}
              {publicPromos.slice(0, 2).map((p) => (
                <div className="offer-card reveal" key={p.code}>
                  <div className="eyebrow">Code promo</div>
                  <div className="big">−{p.value}{p.kind === "percent" ? " %" : " €"}</div>
                  <p className="grow" style={{ margin: 0, color: "var(--ink-2)" }}>{p.label}</p>
                  <span className="chip-code">{p.code}</span>
                  <Link className="btn ghost sm" href={`/reserver?promo=${p.code}`}>En profiter</Link>
                </div>
              ))}
              {FEATURES.birthday && (
                <div className="offer-card reveal">
                  <div className="eyebrow">Anniversaire</div>
                  <div className="big">−{BIRTHDAY_PERCENT} %</div>
                  <p className="grow" style={{ margin: 0, color: "var(--ink-2)" }}>Indiquez votre date d’anniversaire à la réservation : la remise s’applique tout le mois.</p>
                </div>
              )}
              <div className="offer-card reveal">
                <div className="eyebrow">Duo mains + pieds</div>
                <div className="big">−{DUO_DISCOUNT} €</div>
                <p className="grow" style={{ margin: 0, color: "var(--ink-2)" }}>Une pose et une beauté des pieds dans le même rendez-vous.</p>
              </div>
              <div className="offer-card reveal">
                <div className="eyebrow">Parrainage</div>
                <div className="big">−{LOYALTY.referralDiscount} €</div>
                <p className="grow" style={{ margin: 0, color: "var(--ink-2)" }}>Pour votre amie sur sa première pose, et un tampon bonus pour vous.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="modeles">
          <div className="wrap">
            <div className="section-head reveal">
              <div><div className="eyebrow">Modèles signature</div><h2 className="h2" style={{ marginTop: 8 }}>Choisissez, on s’occupe du reste</h2></div>
              <p>Touchez un modèle pour voir le prix et le réserver en un geste.</p>
            </div>
            <div className="reveal"><DesignGallery /></div>
          </div>
        </section>

        <section className="section alt">
          <div className="wrap">
            <div className="section-head reveal">
              <div><div className="eyebrow">Réalisations</div><h2 className="h2" style={{ marginTop: 8 }}>Le travail parle de lui-même</h2></div>
              <a className="btn ghost sm" href={BRAND.instagramUrl} target="_blank" rel="noreferrer">@{BRAND.instagram}</a>
            </div>
            <div className="gallery reveal">
              {GALLERY.map((g) => <img key={g} src={`/gallery/${g}.jpg`} alt="Réalisation SD Beauty Glam" loading="lazy" />)}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className="section-head reveal">
              <div><div className="eyebrow">Réserver</div><h2 className="h2" style={{ marginTop: 8 }}>Plus besoin d’attendre une réponse en DM</h2></div>
            </div>
            <div className="steps">
              <div className="reveal"><div className="step-n">1</div><div className="h3">Composez votre pose</div><p>Prestation, forme, longueur et options. Le prix s’affiche en direct.</p></div>
              <div className="reveal"><div className="step-n">2</div><div className="h3">Montrez votre inspiration</div><p>Ajoutez la photo du modèle qui vous plaît, directement depuis votre galerie.</p></div>
              <div className="reveal"><div className="step-n">3</div><div className="h3">Choisissez votre créneau</div><p>Vous voyez les vraies disponibilités. Le tarif final est confirmé avant le rendez-vous.</p></div>
            </div>
          </div>
        </section>

        <section className="section alt" id="tarifs">
          <div className="wrap">
            <div className="section-head reveal">
              <div><div className="eyebrow">Carte des prestations</div><h2 className="h2" style={{ marginTop: 8 }}>Tarifs</h2></div>
              <p>Formule duo mains + pieds : −{DUO_DISCOUNT} € appliqués automatiquement.</p>
            </div>
            <div className="menu">
              {groups.map((g) => (
                <div key={g.title} className="reveal">
                  <h3>{g.title}</h3>
                  {g.items.map((s) => (
                    <div className="menu-row" key={s.id}>
                      <div className="n">{s.name}{s.detail && <small>{s.detail}</small>}</div>
                      <div className="fill" />
                      <div className="p">{priceLabel(s)}</div>
                    </div>
                  ))}
                  {g.extra.map((e) => (
                    <div className="menu-row" key={e.name}>
                      <div className="n muted">{e.name}</div>
                      <div className="fill" />
                      <div className="p">{e.price} €</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p className="note">Le tarif est confirmé selon le modèle choisi, avant le rendez-vous.</p>
          </div>
        </section>

        <section className="section" id="formes">
          <div className="wrap">
            <div className="section-head reveal">
              <div><div className="eyebrow">Guide</div><h2 className="h2" style={{ marginTop: 8 }}>Formes et longueurs</h2></div>
              <p>Les tailles XS à M sont incluses. Taille L : +5 €, taille XL : +10 €.</p>
            </div>
            <div className="shapes">
              {SHAPES.map((s) => (
                <div className="shape-card reveal" key={s.id}>
                  <ShapeIcon shape={s.id} length={3} />
                  <div className="h3">{s.name}</div>
                </div>
              ))}
            </div>
            <div className="len-scale reveal" aria-label="Échelle des longueurs">
              {LENGTHS.map((l, i) => (
                <div key={l.id}><span style={{ height: 30 + i * 16 }} />{l.name}{l.extra ? ` · +${l.extra} €` : ""}</div>
              ))}
            </div>
          </div>
        </section>

        <section className="section alt" id="fidelite">
          <div className="wrap loyal">
            <div className="reveal">
              <div className="eyebrow">Carte de fidélité</div>
              <h2 className="h2" style={{ marginTop: 8 }}>Chaque pose vous rapproche de 30 € offerts</h2>
              <ul className="perks">
                {LOYALTY.rewards.map((r) => (<li key={r.at}><b>{r.at}e</b><span>{r.label}</span></li>))}
                <li><b>+1</b><span>Parrainez une amie : elle a −{LOYALTY.referralDiscount} € sur sa première pose, vous gagnez un tampon.</span></li>
              </ul>
              <Link className="btn ghost" href="/fidelite">Voir ma carte</Link>
            </div>
            <div className="card-fid reveal" aria-label="Exemple de carte de fidélité">
              <div className="top">
                <div><div className="mono-mark">SD</div><div className="mono-word" style={{ opacity: .7 }}>Beauty Glam</div></div>
                <div className="eyebrow" style={{ color: "rgba(255,253,251,.65)" }}>Carte fidélité</div>
              </div>
              <div className="stamps">
                {Array.from({ length: LOYALTY.goal }).map((_, i) => (
                  <i key={i} className={i < 6 ? "on" : LOYALTY.rewards.some((r) => r.at === i + 1) ? "gift" : ""}>{i < 6 ? "✓" : i + 1}</i>
                ))}
              </div>
              <div className="small" style={{ opacity: .7 }}>Exemple · 6 tampons sur {LOYALTY.goal}</div>
            </div>
          </div>
        </section>

        <section className="section" id="cadeaux">
          <div className="wrap loyal">
            <div className="gift-card reveal" aria-hidden="true">
              <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
                <div><div className="mono-mark">SD</div><div className="mono-word" style={{ opacity: .75 }}>Beauty Glam</div></div>
                <div className="eyebrow" style={{ color: "rgba(255,253,251,.75)" }}>Carte cadeau</div>
              </div>
              <div className="amt" style={{ position: "relative" }}>50 €</div>
            </div>
            <div className="reveal">
              <div className="eyebrow">Boutique</div>
              <h2 className="h2" style={{ marginTop: 8 }}>Offrez des ongles parfaits</h2>
              <p style={{ color: "var(--ink-2)" }}>Cartes cadeaux de 30 à 100 €, ou packs prépayés pour économiser toute l’année.</p>
              <ul className="perks">
                {PACKS.map((p) => <li key={p.id}><b style={{ minWidth: 70 }}>+{p.credit - p.pay} €</b><span><b style={{ fontFamily: "var(--body)", fontSize: "1rem", color: "var(--ink)" }}>{p.name}</b> · payez {p.pay} €, profitez de {p.credit} €</span></li>)}
              </ul>
              <Link className="btn" href="/cadeau">Offrir ou économiser</Link>
            </div>
          </div>
        </section>

        {reviews.length > 0 && (
          <section className="section alt">
            <div className="wrap">
              <div className="section-head reveal">
                <div><div className="eyebrow">Avis clientes</div><h2 className="h2" style={{ marginTop: 8 }}>Elles en parlent</h2></div>
                {avg && <p><span className="stars">★★★★★</span> {avg} sur 5 · {reviews.length} avis</p>}
              </div>
              <div className="reviews">
                {reviews.slice(0, 6).map((r) => (
                  <div className="review reveal" key={r.id}>
                    <div className="stars" aria-label={`${r.rating} sur 5`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>
                    <p>« {r.text} »</p>
                    <div className="small muted">{r.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="section">
          <div className="wrap info-grid">
            <div className="reveal">
              <div className="eyebrow">Où</div>
              <p className="h3" style={{ marginTop: 10 }}>{BRAND.city}</p>
              <p className="muted small">L’adresse exacte vous est envoyée à la confirmation du rendez-vous.</p>
            </div>
            <div className="reveal">
              <div className="eyebrow">Bon à savoir</div>
              <ul className="small" style={{ paddingLeft: 18, color: "var(--ink-2)" }}>
                {POLICIES.map((p) => <li key={p} style={{ marginBottom: 6 }}>{p}</li>)}
              </ul>
            </div>
            <div className="reveal">
              <div className="eyebrow">Une question</div>
              <p style={{ marginTop: 10 }}>Écrivez sur Instagram</p>
              <a className="btn ghost sm" href={BRAND.instagramUrl} target="_blank" rel="noreferrer">@{BRAND.instagram}</a>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap">
          <span>© {new Date().getFullYear()} SD Beauty Glam · Ongles · Pédicure · Brow lift</span>
          <span style={{ display: "flex", gap: 16, flexWrap: "wrap" }}><Link href="/cadeau" className="muted">Cartes cadeaux</Link><Link href="/mentions-legales" className="muted">Mentions légales</Link><Link href="/confidentialite" className="muted">Confidentialité</Link><Link href="/admin" className="muted">Espace gérante</Link></span>
        </div>
      </footer>
      <div className="mobile-cta">
        <div><div className="eyebrow" style={{ letterSpacing: ".18em" }}>Pose dès</div><div className="h3">30 €</div></div>
        <Link className="btn" href="/reserver">Réserver</Link>
      </div>
      <RevealOnScroll />
      {popupPromo && <WelcomePopup code={popupPromo.code} label={popupPromo.label} />}
      <FlashNudge slot={flash[0] ? { id: flash[0].id, date: flash[0].date, time: flash[0].time, flash: flash[0].flash } : null} />
    </>
  );
}
