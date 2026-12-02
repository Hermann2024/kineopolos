export type ScoreQuestion = {
  id: string;
  label: string;
  options: { value: number; label: string }[];
};

export type ClinicalInstrument = {
  id: string;
  title: string;
  short: string;
  domain: string;
  maxScore: number;
  /** lower = better for disability indices */
  lowerIsBetter: boolean;
  description: string;
  questions: ScoreQuestion[];
};

const likert0to5 = (labels: string[]): { value: number; label: string }[] =>
  labels.map((label, value) => ({ value, label }));

export const CLINICAL_INSTRUMENTS: ClinicalInstrument[] = [
  {
    id: "EVA",
    title: "Échelle visuelle analogique",
    short: "EVA",
    domain: "Douleur",
    maxScore: 10,
    lowerIsBetter: true,
    description: "Intensité de douleur perçue de 0 (aucune) à 10 (maximale).",
    questions: [
      {
        id: "eva",
        label: "Douleur actuelle",
        options: Array.from({ length: 11 }, (_, i) => ({
          value: i,
          label: String(i),
        })),
      },
    ],
  },
  {
    id: "ODI",
    title: "Oswestry Disability Index",
    short: "ODI",
    domain: "Lombalgie",
    maxScore: 50,
    lowerIsBetter: true,
    description: "Handicap fonctionnel lié à la lombalgie (10 items × 0–5).",
    questions: [
      "Intensité de la douleur",
      "Soins personnels",
      "Soulever",
      "Marche",
      "Position assise",
      "Position debout",
      "Sommeil",
      "Vie sexuelle",
      "Vie sociale",
      "Voyages",
    ].map((label, i) => ({
      id: `odi_${i}`,
      label,
      options: likert0to5([
        "Aucune limitation",
        "Légère",
        "Modérée",
        "Importante",
        "Sévère",
        "Impossible / extrême",
      ]),
    })),
  },
  {
    id: "NDI",
    title: "Neck Disability Index",
    short: "NDI",
    domain: "Cervicalgie",
    maxScore: 50,
    lowerIsBetter: true,
    description: "Handicap cervical (10 items).",
    questions: [
      "Douleur",
      "Soins personnels",
      "Soulever",
      "Lecture",
      "Céphalées",
      "Concentration",
      "Travail",
      "Conduite",
      "Sommeil",
      "Loisirs",
    ].map((label, i) => ({
      id: `ndi_${i}`,
      label,
      options: likert0to5([
        "Aucune",
        "Légère",
        "Modérée",
        "Importante",
        "Sévère",
        "Extrême",
      ]),
    })),
  },
  {
    id: "QuickDASH",
    title: "QuickDASH",
    short: "Q-DASH",
    domain: "Membre supérieur",
    maxScore: 100,
    lowerIsBetter: true,
    description: "Handicap membre supérieur (score 0–100).",
    questions: [
      "Ouvrir un bocal serré",
      "Travaux ménagers lourds",
      "Porter un sac de courses",
      "Se laver le dos",
      "Couper avec un couteau",
      "Activités récréatives",
      "Impact social",
      "Limitation au travail",
      "Douleur",
      "Fourmillements",
      "Sommeil",
    ].map((label, i) => ({
      id: `qd_${i}`,
      label,
      options: [
        { value: 1, label: "Aucune difficulté" },
        { value: 2, label: "Légère" },
        { value: 3, label: "Modérée" },
        { value: 4, label: "Sévère" },
        { value: 5, label: "Impossible" },
      ],
    })),
  },
  {
    id: "LEFS",
    title: "Lower Extremity Functional Scale",
    short: "LEFS",
    domain: "Membre inférieur",
    maxScore: 80,
    lowerIsBetter: false,
    description: "Fonction membre inférieur (0–80, plus haut = mieux).",
    questions: [
      "Travaux habituels",
      "Loisirs habituels",
      "Entrer/sortir du bain",
      "Marcher entre pièces",
      "Chausser des chaussures",
      "S'accroupir",
      "Soulever un objet",
      "Travaux légers",
      "Travaux lourds",
      "Entrer/sortir voiture",
      "Marcher 2 pâtés",
      "Marcher 1 km",
      "Monter/descendre escaliers",
      "Se tenir debout 1 h",
      "S'asseoir 1 h",
      "Courir terrain plat",
      "Courir terrain irrégulier",
      "Changements direction rapides",
      "Sauts",
      "Rouler sur le côté au lit",
    ].map((label, i) => ({
      id: `lefs_${i}`,
      label,
      options: [
        { value: 0, label: "Extrême difficulté" },
        { value: 1, label: "Beaucoup" },
        { value: 2, label: "Modérée" },
        { value: 3, label: "Un peu" },
        { value: 4, label: "Aucune" },
      ],
    })),
  },
];

export function computeInstrumentScore(
  instrumentId: string,
  answers: Record<string, number>,
): { score: number; maxScore: number; percent: number } | null {
  const instrument = CLINICAL_INSTRUMENTS.find((i) => i.id === instrumentId);
  if (!instrument) return null;

  if (instrumentId === "QuickDASH") {
    const values = instrument.questions
      .map((q) => answers[q.id])
      .filter((v) => typeof v === "number");
    if (values.length < 10) return null;
    const sum = values.reduce((a, b) => a + b, 0);
    const score = ((sum / values.length) - 1) * 25;
    return { score: Math.round(score * 10) / 10, maxScore: 100, percent: score };
  }

  const score = instrument.questions.reduce((acc, q) => acc + (answers[q.id] ?? 0), 0);
  const percent = (score / instrument.maxScore) * 100;
  return {
    score,
    maxScore: instrument.maxScore,
    percent: Math.round(percent * 10) / 10,
  };
}

export function interpretScore(
  instrumentId: string,
  score: number,
  percent?: number | null,
): string {
  const p = percent ?? score;
  if (instrumentId === "LEFS") {
    if (score >= 70) return "Fonction élevée";
    if (score >= 50) return "Fonction modérée";
    if (score >= 30) return "Limitation notable";
    return "Limitation sévère";
  }
  if (instrumentId === "EVA") {
    if (score <= 3) return "Douleur faible";
    if (score <= 6) return "Douleur modérée";
    return "Douleur forte";
  }
  if (p < 20) return "Handicap minime";
  if (p < 40) return "Handicap modéré";
  if (p < 60) return "Handicap sévère";
  return "Handicap invalidant";
}
