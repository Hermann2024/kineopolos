/** Identité légale de l'éditeur logiciel — TECH-CONSULTING */
export const EDITOR = {
  brand: "TECH-CONSULTING",
  legalName: "Alain Nana Tchoubo",
  publication: "Alain Hermann Nana Tchoubo (NANA HERMANN)",
  status: "Entrepreneur individuel",
  siren: "131105124",
  siret: "13110512400013",
  ape: "62.01Z",
  apeLabel: "Programmation informatique",
  address: "104 rue Alfred Delecourt",
  postalCode: "59150",
  city: "Wattrelos",
  country: "France",
  email: "contact@tech-consult-ing.fr",
  phone: "07 89 71 82 02",
  phoneE164: "+33789718202",
  website: "https://tech-consult-ing.fr",
  software: "Kinéopolos",
  softwareVersion: "1.0.0-cnda",
} as const;

export const CNDA_REGISTRATION_CHECKLIST = [
  {
    step: 1,
    title: "Inscription portail CNDA",
    detail:
      "Créer le compte éditeur avec SIRET 13110512400013, raison Alain Nana Tchoubo / TECH-CONSULTING, contact@tech-consult-ing.fr",
    url: "https://cnda.ameli.fr/editeurs/referencer-un-logiciel/",
  },
  {
    step: 2,
    title: "Obtenir le NIE",
    detail: "Le CNDA renvoie le Numéro d’Identifiant Éditeur après validation du dossier société.",
  },
  {
    step: 3,
    title: "Créer le logiciel Kinéopolos",
    detail:
      "Sur le portail : nom Kinéopolos, type facturation SESAM-Vitale, mode SaaS / réseau distant → obtenir le NIL.",
  },
  {
    step: 4,
    title: "Signer le protocole d’agrément DI",
    detail: "Contrat CNDA (agrément Dispositif Intégré). À partir de nov. 2026, guichet unique CNDA.",
  },
  {
    step: 5,
    title: "Choisir / intégrer un moteur agréé",
    detail:
      "Contacter un fournisseur de moteur Sesam-Vitale (DI) compatible SaaS, puis remplacer kineopolos-sim.",
  },
  {
    step: 6,
    title: "Recette + tests CNDA",
    detail: "Exécuter le guide de tests, déposer le dossier, passer la vérification CNDA.",
  },
  {
    step: 7,
    title: "Hébergement HDS",
    detail:
      "Migrer les données de santé vers un hébergeur certifié HDS (OVH classique ≠ HDS santé).",
  },
] as const;
