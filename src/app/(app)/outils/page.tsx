import Link from "next/link";
import {
  Brain,
  Mic,
  Route,
  Video,
  QrCode,
  Smartphone,
  Activity,
  Sparkles,
  ClipboardCheck,
  ListOrdered,
  ScanFace,
  Ruler,
  Gauge,
} from "lucide-react";
import { PageHeader, Panel } from "@/components/ui";

const tools = [
  {
    href: "/seances",
    icon: Brain,
    title: "Assistant clinique IA",
    text: "Génère anamnèse, bilan, traitement et objectifs à partir du motif + protocole + dictée.",
    tag: "IA locale",
  },
  {
    href: "/seances",
    icon: Mic,
    title: "Dictée vocale FR",
    text: "Web Speech API : dictez pendant la séance, la note se structure ensuite.",
    tag: "Temps réel",
  },
  {
    href: "/scores",
    icon: Gauge,
    title: "Scores PROMs",
    text: "ODI, NDI, QuickDASH, LEFS, EVA — trajectoires patient evidence-based.",
    tag: "Outcome",
  },
  {
    href: "/posture",
    icon: ScanFace,
    title: "Analyse posturale",
    text: "Caméra locale, ligne de gravité, asymétries — sans envoi cloud.",
    tag: "Vision on-device",
  },
  {
    href: "/goniometre",
    icon: Ruler,
    title: "Goniomètre digital",
    text: "Inclinomètre smartphone (DeviceOrientation) pour mesurer les ROM.",
    tag: "Capteurs",
  },
  {
    href: "/checkin",
    icon: ClipboardCheck,
    title: "Check-in salle d’attente",
    text: "QR patient, file temps réel, appel en salle — zéro papier.",
    tag: "Digital twin",
  },
  {
    href: "/file-attente",
    icon: ListOrdered,
    title: "File intelligente",
    text: "Matching priorité × trous d’agenda pour combler les annulations.",
    tag: "Ops IA",
  },
  {
    href: "/agenda",
    icon: Activity,
    title: "Prédiction no-show",
    text: "Score de risque sur chaque RDV (rappels, historique, créneau).",
    tag: "Predictive",
  },
  {
    href: "/protocoles",
    icon: Route,
    title: "Protocoles de soins",
    text: "Parcours lombalgie, LCA, épaule, cervicalgie, respiratoire.",
    tag: "Evidence-based",
  },
  {
    href: "/teleconsultation",
    icon: Video,
    title: "Téléconsultation",
    text: "Salle vidéo + lien patient, suivi à distance et ETP.",
    tag: "WebRTC-ready",
  },
  {
    href: "/parametres",
    icon: QrCode,
    title: "QR réservation",
    text: "Page RDV publique à afficher en salle d’attente.",
    tag: "Self-service",
  },
  {
    href: "/patient/login",
    icon: Smartphone,
    title: "App patient PWA",
    text: "Exercices, EVA domicile, messagerie — installable hors-ligne.",
    tag: "PWA offline",
  },
  {
    href: "/sesam-vitale",
    icon: Sparkles,
    title: "Sesam-Vitale CNDA",
    text: "Flux FSE : CPS, Vitale, lots, NOEMIE, SCOR, audit.",
    tag: "Conformité",
  },
];

export default function OutilsPage() {
  return (
    <div>
      <PageHeader
        title="Outils métier nouvelle génération"
        subtitle="Stack 2026 : PROMs, vision on-device, capteurs, check-in, file IA, PWA"
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link key={tool.title} href={tool.href}>
              <Panel className="h-full transition hover:-translate-y-1 hover:border-[var(--brand)]">
                <div className="mb-3 flex items-center justify-between">
                  <div className="rounded-xl bg-[var(--brand-soft)] p-2.5 text-[var(--brand)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                    {tool.tag}
                  </span>
                </div>
                <h2 className="text-lg font-semibold">{tool.title}</h2>
                <p className="mt-2 text-sm text-[var(--muted)]">{tool.text}</p>
              </Panel>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
