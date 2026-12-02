export type ProtocolStep = {
  week: string;
  focus: string;
  exercises: string[];
  caution: string;
};

export type CareProtocol = {
  id: string;
  title: string;
  specialty: string;
  duration: string;
  tags: string[];
  assessment: string[];
  steps: ProtocolStep[];
  goals: string[];
};

export const CARE_PROTOCOLS: CareProtocol[] = [
  {
    id: "lombalgie-mecanique",
    title: "Lombalgie mécanique commune",
    specialty: "Rachis",
    duration: "4–6 semaines",
    tags: ["EVA", "Éducation", "Actif"],
    assessment: [
      "EVA douleur + DN4 si neuropathique suspecté",
      "Schober / doigts-sol",
      "Lasègue / réflexes / force",
      "Red flags (trauma, fièvre, déficit)",
    ],
    goals: ["Réduire EVA ≤ 3", "Reprise activité progressive", "Autonomie exercices"],
    steps: [
      {
        week: "S1–S2",
        focus: "Antalgie + éducation gestuelle",
        exercises: ["Respiration diaphragmatique", "Cat-camel", "Pont fessier"],
        caution: "Éviter flexion prolongée chargée",
      },
      {
        week: "S3–S4",
        focus: "Stabilisation lombo-pelvienne",
        exercises: ["Bird-dog", "Gainage latéral", "Squat assisté"],
        caution: "Progression sans reproduction douleur > EVA 4",
      },
      {
        week: "S5–S6",
        focus: "Reconditionnement / reprise",
        exercises: ["Marche fractionnée", "Hip hinge", "Port de charge léger"],
        caution: "Réévaluer si stagnation > 2 semaines",
      },
    ],
  },
  {
    id: "post-lca",
    title: "Rééducation post-LCA (J+90 → reprise course)",
    specialty: "Sport / Genou",
    duration: "8–12 semaines",
    tags: ["Proprioception", "Force", "RTS"],
    assessment: [
      "Amplitude flexion/extension",
      "Force Q / ischio (ratio)",
      "Tests hop / équilibre unipodal",
      "Score IKDC / Lysholm",
    ],
    goals: ["Force ≥ 90% controlatéral", "Confiance RTS", "Course progressive"],
    steps: [
      {
        week: "Phase force",
        focus: "Renforcement & contrôle neuromoteur",
        exercises: ["Leg press unilatéral", "Nordic curl assisté", "Step-down"],
        caution: "Surveiller gonflement / EVA",
      },
      {
        week: "Phase plyo",
        focus: "Plyométrie & agilité",
        exercises: ["Mini-bounds", "Lateral hops", "Décélération"],
        caution: "Critères de passage phase avant course",
      },
      {
        week: "RTS",
        focus: "Return to sport",
        exercises: ["Course progressive", "Changements de direction", "Spécifique sport"],
        caution: "Validation médico-kiné avant match",
      },
    ],
  },
  {
    id: "epaule-tendino",
    title: "Tendinopathie coiffe / conflit",
    specialty: "Épaule",
    duration: "6–8 semaines",
    tags: ["Excentrique", "Scapula", "Charge"],
    assessment: [
      "EVA / QuickDASH",
      "Tests Neer / Hawkins / Jobe",
      "Contrôle scapulaire",
      "Amplitude active/passive",
    ],
    goals: ["Douleur d’effort ↓", "Force élévation", "Reprise gestes overhead"],
    steps: [
      {
        week: "S1–S2",
        focus: "Charge isométrique & scapula",
        exercises: ["Isométriques coiffe", "Wall slides", "Serratus punch"],
        caution: "Éviter amplitude douloureuse forcée",
      },
      {
        week: "S3–S5",
        focus: "Excentrique / lourd-lent",
        exercises: ["External rotation band", "Full can contrôlé", "Rowing scapulaire"],
        caution: "Augmenter charge 10% / semaine max",
      },
      {
        week: "S6–S8",
        focus: "Fonctionnel métier / sport",
        exercises: ["Poussées", "Lancers légers", "Endurance gestuelle"],
        caution: "Reprise overhead progressive",
      },
    ],
  },
  {
    id: "cervicalgie",
    title: "Cervicalgie avec céphalées de tension",
    specialty: "Rachis cervical",
    duration: "3–5 semaines",
    tags: ["Mobilité", "Posture", "Neurodynamique"],
    assessment: [
      "EVA + fréquence céphalées",
      "Amplitude cervicale",
      "Tests neuro (réflexes, force, sensibilité)",
      "Trigger points / posture",
    ],
    goals: ["Mobilité indolore", "↓ céphalées", "Ergonomie bureau"],
    steps: [
      {
        week: "S1",
        focus: "Mobilité douce + éducation",
        exercises: ["Rotations contrôlées", "Chin tuck", "Étirements trapèzes"],
        caution: "Stop si vertiges / irradiations majeures",
      },
      {
        week: "S2–S3",
        focus: "Endurance deep neck flexors",
        exercises: ["Cranio-cervical flexion", "YTW scapulaire", "Pauses écran"],
        caution: "Dose 2–3×/jour courte",
      },
      {
        week: "S4–S5",
        focus: "Reprise charge / sport",
        exercises: ["Renforcement progressif", "Proprioception tête", "Ergonomie durable"],
        caution: "Surveiller récidive céphalées",
      },
    ],
  },
  {
    id: "respiratoire",
    title: "Rééducation respiratoire post-infectieuse",
    specialty: "Respiratoire",
    duration: "3–4 semaines",
    tags: ["Spirométrie", "Désencombrement", "Effort"],
    assessment: [
      "Saturation / dyspnée Borg",
      "Amplitude thoracique",
      "Force musculaire périphérique",
      "Tolérance effort 6MWT si possible",
    ],
    goals: ["Améliorer dyspnée", "Capacité d’effort", "Autonomie techniques"],
    steps: [
      {
        week: "S1",
        focus: "Ventilation & désencombrement",
        exercises: ["ELTGOL / AFE adapté", "Inspiration lente profonde", "Positionnement"],
        caution: "Surveillance SpO2",
      },
      {
        week: "S2–S3",
        focus: "Réentraînement à l’effort",
        exercises: ["Marche fractionnée", "Renforcement membres", "Respiration à l’effort"],
        caution: "Arrêt si SpO2 < seuil défini",
      },
      {
        week: "S4",
        focus: "Autonomie & prévention",
        exercises: ["Programme domicile", "Éducation signes d’alerte", "Reprise activité"],
        caution: "Réévaluation médicale si rechute",
      },
    ],
  },
];

/** Génère une trame de note clinique (assistant IA local, sans API externe). */
export function generateSessionDraft(input: {
  motif: string;
  painScore?: number | null;
  protocolId?: string | null;
  rawNotes?: string;
}) {
  const protocol = CARE_PROTOCOLS.find((p) => p.id === input.protocolId);
  const pain = input.painScore ?? null;
  const motif = input.motif || protocol?.title || "Séance de kinésithérapie";

  const anamnese = [
    `Motif : ${motif}.`,
    pain != null ? `Douleur déclarée EVA ${pain}/10.` : "Douleur à préciser (EVA).",
    input.rawNotes?.trim()
      ? `Éléments dictés / saisis : ${input.rawNotes.trim()}`
      : "Pas de note libre complémentaire.",
  ].join(" ");

  const assessment = protocol
    ? `Bilan orienté « ${protocol.title} » : ${protocol.assessment.slice(0, 3).join(" ; ")}.`
    : "Bilan clinique : inspection, mobilité active/passive, tests spécifiques selon région, EVA, retentissement fonctionnel.";

  const treatment = protocol
    ? `Traitement : ${protocol.steps[0].exercises.join(", ")}. Focus ${protocol.steps[0].focus}.`
    : "Traitement : techniques manuelles adaptées, exercices actifs, éducation thérapeutique.";

  const nextSteps = protocol
    ? `Prochaine étape : ${protocol.steps[1]?.focus || protocol.goals[0]}. Vigilance : ${protocol.steps[0].caution}.`
    : "Prochaine étape : réévaluer EVA et progression des exercices à domicile.";

  return {
    motif,
    anamnese,
    assessment,
    treatment,
    techniques: protocol
      ? "Exercices actifs, éducation, techniques manuelles selon tolérance"
      : "Mobilisation, massage, exercices actifs",
    evolution:
      pain != null
        ? `EVA ${pain}/10 en début de séance. Objectif : baisse d’au moins 2 points ou amélioration fonctionnelle.`
        : "Évolution à objectiver (EVA, amplitude, fonction).",
    goals: protocol?.goals.join(" · ") || "Réduction douleur, gain mobilité, autonomie",
    nextSteps,
  };
}
