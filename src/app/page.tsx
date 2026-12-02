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
    <div className="min-h-screen bg-[var(--background)] text-[var(--ink)]">
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="font-[family-name:var(--font-display)] text-2xl text-white">
            Kiné<span className="text-[var(--accent)]">opolos</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-xl px-4 py-2 text-sm font-semibold text-white/90 hover:bg-white/10 sm:inline-flex"
            >
              Connexion
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[var(--brand-dark)] shadow-sm transition hover:-translate-y-0.5"
            >
              Essai 14 jours
            </Link>
          </div>
        </div>
      </header>

      <section className="landing-hero relative min-h-[100svh] overflow-hidden text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_35%)]" />
        <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-6 pb-20 pt-32 sm:justify-center sm:pb-0">
          <p className="animate-rise mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-white/70">
            SaaS kinésithérapie
          </p>
          <h1 className="animate-rise font-[family-name:var(--font-display)] text-5xl leading-[1.05] tracking-tight sm:text-7xl">
            Kinéopolos
          </h1>
          <p className="animate-rise-delay mt-5 max-w-xl text-lg text-white/85 sm:text-xl">
            IA clinique, dictée vocale, protocoles de soins, téléconsultation, Sesam-Vitale
            et app patient — le cockpit 2026 du kiné, en SaaS.
          </p>
          <div className="animate-rise-delay mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[#3a2a05] transition hover:-translate-y-0.5"
            >
              Démarrer gratuitement
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold backdrop-blur transition hover:bg-white/20"
            >
              Voir la démo
            </Link>
          </div>
          <p className="mt-4 text-sm text-white/65">
            Kiné : hermann@kineopolos.fr · Hermann2026! · Patient : /patient/login
          </p>
        </div>
        <div className="animate-float pointer-events-none absolute bottom-10 right-8 hidden rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur md:block">
          <p className="text-xs uppercase tracking-wider text-white/60">Aujourd&apos;hui</p>
          <p className="mt-1 font-semibold">12 séances · 680€ encaissés</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
            Tout le cabinet, un seul abonnement
          </h2>
          <p className="mt-3 text-[var(--muted)]">
            Inspiré des meilleurs gestionnaires (OsteoEasy & co), pensé pour la pratique
            française du kiné libéral et des centres.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <article
                key={f.title}
                className="rounded-2xl border border-[var(--line)] bg-white/80 p-5 shadow-[0_20px_50px_-36px_rgba(13,45,42,0.45)] transition hover:-translate-y-1"
              >
                <div className="mb-4 inline-flex rounded-xl bg-[var(--brand-soft)] p-2.5 text-[var(--brand)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{f.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="tarifs" className="border-y border-[var(--line)] bg-white/70 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">
            Tarifs SaaS simples
          </h2>
          <p className="mt-3 max-w-xl text-[var(--muted)]">
            14 jours d&apos;essai inclus. Sans engagement. Vos données restent exportables.
          </p>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl border p-6 ${
                  plan.featured
                    ? "border-[var(--brand)] bg-[var(--brand)] text-white shadow-xl"
                    : "border-[var(--line)] bg-white"
                }`}
              >
                <p className="text-sm font-semibold uppercase tracking-wide opacity-80">
                  {plan.name}
                </p>
                <p className="mt-3 font-[family-name:var(--font-display)] text-4xl">
                  {plan.price}
                  <span className="text-base font-sans opacity-80">{plan.detail}</span>
                </p>
                <ul className="mt-6 space-y-2 text-sm">
                  {plan.points.map((p) => (
                    <li key={p}>✓ {p}</li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={`mt-8 inline-flex rounded-xl px-4 py-2.5 text-sm font-bold ${
                    plan.featured
                      ? "bg-white text-[var(--brand-dark)]"
                      : "bg-[var(--brand)] text-white"
                  }`}
                >
                  Choisir {plan.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-10 text-sm text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-[family-name:var(--font-display)] text-lg text-[var(--ink)]">
            Kinéopolos
          </div>
          <p className="mt-1">
            Édité par{" "}
            <a
              href="https://tech-consult-ing.fr"
              className="font-semibold text-[var(--brand)]"
              target="_blank"
              rel="noreferrer"
            >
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
