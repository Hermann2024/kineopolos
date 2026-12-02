import Link from "next/link";
import {
  CalendarDays,
  ClipboardCheck,
  Dumbbell,
  LineChart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: CalendarDays,
    title: "Agenda multi-praticiens",
    text: "Salles, créneaux, confirmations et vue journée/semaine pensés pour le flux cabinet.",
  },
  {
    icon: ClipboardCheck,
    title: "Dossier clinique complet",
    text: "Anamnèse, bilans, schéma corporel, EVA, techniques et historique de séances.",
  },
  {
    icon: Dumbbell,
    title: "Prescriptions d'exercices",
    text: "Bibliothèque prête à l'emploi et programmes personnalisés pour vos patients.",
  },
  {
    icon: LineChart,
    title: "Pilotage du cabinet",
    text: "Recettes, taux de remplissage, patients actifs et suivi des impayés.",
  },
  {
    icon: ShieldCheck,
    title: "Consentements RGPD",
    text: "Collecte et signature numérique des consentements, classés dans le dossier.",
  },
  {
    icon: Sparkles,
    title: "Réservation en ligne",
    text: "Page publique à votre nom : vos patients prennent RDV 24/7 sans téléphone.",
  },
];

const plans = [
  {
    name: "Solo",
    price: "39€",
    detail: "/mois · 1 praticien",
    points: ["Agenda & patients", "Séances & body chart", "Factures PDF", "RDV en ligne"],
  },
  {
    name: "Cabinet",
    price: "79€",
    detail: "/mois · jusqu'à 5 praticiens",
    points: ["Tout Solo", "Multi-agenda", "Stats avancées", "Consentements"],
    featured: true,
  },
  {
    name: "Centre",
    price: "149€",
    detail: "/mois · illimité",
    points: ["Tout Cabinet", "Multi-salles", "Rôles équipe", "Support prioritaire"],
  },
];

export default function HomePage() {
  return (
    <div className="landing-page min-h-screen text-[var(--ink)]">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Link href="/" className="landing-brand">
            Kiné<span>opolos</span>
          </Link>
          <div className="landing-nav-actions">
            <Link href="/login" className="landing-nav-ghost">
              Connexion
            </Link>
            <Link href="/register" className="landing-nav-cta">
              Essai 14 jours
            </Link>
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-content">
          <p className="landing-kicker animate-rise">SaaS kinésithérapie</p>
          <h1 className="landing-title animate-rise">
            Kiné<em>opolos</em>
          </h1>
          <span className="landing-title-rule" aria-hidden />
          <p className="landing-lead animate-rise-delay">
            IA clinique, dictée vocale, protocoles, téléconsultation et Sesam-Vitale —
            le cockpit du kiné, en SaaS.
          </p>
          <div className="landing-actions animate-rise-late">
            <Link href="/register" className="landing-btn landing-btn-primary">
              Démarrer gratuitement
            </Link>
            <Link href="/login" className="landing-btn landing-btn-ghost">
              Voir la démo
            </Link>
          </div>
          <p className="landing-demo-note animate-rise-late">
            Démo · hermann@kineopolos.fr · Hermann2026!
          </p>
        </div>
      </section>

      <section className="landing-section">
        <div className="landing-section-head">
          <h2>Tout le cabinet, un seul abonnement</h2>
          <p>
            Pensé pour la pratique française du kiné libéral et des centres — agenda,
            clinique et facturation dans le même fil.
          </p>
        </div>
        <div className="landing-features">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <article key={f.title} className="landing-feature">
                <div className="landing-feature-icon">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="tarifs" className="landing-pricing">
        <div className="landing-section">
          <div className="landing-section-head">
            <h2>Tarifs simples</h2>
            <p>14 jours d&apos;essai inclus. Sans engagement. Données exportables.</p>
          </div>
          <div className="landing-plans">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`landing-plan${plan.featured ? " is-featured" : ""}`}
              >
                <p className="landing-plan-name">{plan.name}</p>
                <p className="landing-plan-price">
                  {plan.price}
                  <span>{plan.detail}</span>
                </p>
                <ul>
                  {plan.points.map((p) => (
                    <li key={p}>✓ {p}</li>
                  ))}
                </ul>
                <Link href="/register" className="landing-plan-cta">
                  Choisir {plan.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div>
          <div className="landing-footer-brand">Kinéopolos</div>
          <p className="mt-1">
            Édité par{" "}
            <a href="https://tech-consult-ing.fr" target="_blank" rel="noreferrer">
              TECH-CONSULTING
            </a>{" "}
            · SIRET 13110512400013 · Wattrelos
          </p>
        </div>
        <p>SaaS kinésithérapeutes · contact@tech-consult-ing.fr</p>
      </footer>
    </div>
  );
}
