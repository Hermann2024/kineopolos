import { prisma } from "./db";

/** Exigences CNDA / Sesam-Vitale pour un logiciel kiné (périmètre facturation). */
export const CNDA_REQUIREMENTS = [
  {
    id: "nie-nil",
    title: "NIE / NIL éditeur",
    description: "Société et logiciel identifiés au portail CNDA",
    category: "Administratif",
  },
  {
    id: "reseau-distant",
    title: "Option réseau distant",
    description: "Obligatoire pour un SaaS (serveur hors cabinet)",
    category: "Architecture",
  },
  {
    id: "cps",
    title: "Authentification CPS",
    description: "Lecture carte CPS, identité PS, signature FSE",
    category: "Sécurité",
  },
  {
    id: "vitale",
    title: "Lecture Vitale / ApCV",
    description: "Carte Vitale physique ou appli carte Vitale",
    category: "Droits",
  },
  {
    id: "adr",
    title: "ADR — acquisition des droits",
    description: "Contrôle des droits AMO avant facturation",
    category: "Droits",
  },
  {
    id: "fse",
    title: "Émission FSE",
    description: "Actes NGAP, montants AMO/AMC/patient, traçabilité",
    category: "Facturation",
  },
  {
    id: "mode-degrade",
    title: "Mode dégradé",
    description: "Facturation possible sans Vitale (secours)",
    category: "Facturation",
  },
  {
    id: "signature",
    title: "Signature électronique CPS",
    description: "FSE signée avant mise en lot",
    category: "Sécurité",
  },
  {
    id: "lots",
    title: "Lots de télétransmission",
    description: "Regroupement FSE, clôture, envoi sécurisé",
    category: "Télétransmission",
  },
  {
    id: "noemie",
    title: "Retours NOEMIE",
    description: "Traitement des accusés et rejets AMO",
    category: "Télétransmission",
  },
  {
    id: "scor",
    title: "SCOR",
    description: "Pièces justificatives numérisées liées aux FSE",
    category: "Télétransmission",
  },
  {
    id: "journal",
    title: "Journal d'audit",
    description: "Traçabilité complète des opérations de facturation",
    category: "Conformité",
  },
  {
    id: "versioning",
    title: "Version logicielle figée",
    description: "Agrément délivré pour une version précise",
    category: "Conformité",
  },
  {
    id: "moteur",
    title: "Moteur facturation agréé",
    description: "Intégration d'un DI/moteur CNDA (ou développement propre)",
    category: "Intégration",
  },
] as const;

export async function auditCnda(input: {
  organizationId: string;
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  detail?: string | null;
}) {
  await prisma.cndaAuditLog.create({
    data: {
      organizationId: input.organizationId,
      userId: input.userId || null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId || null,
      detail: input.detail || null,
    },
  });
}

export function evaluateCndaChecklist(org: {
  nie: string | null;
  nil: string | null;
  reseauDistant: boolean;
  scorEnabled: boolean;
  apcvEnabled: boolean;
  adrEnabled: boolean;
  cndaAgreementNo: string | null;
  cndaMaturity: string;
  facturationEngine: string;
  softwareVersion: string;
}, counts: {
  cpsSessions: number;
  vitaleReadings: number;
  signedFses: number;
  lots: number;
  noemie: number;
  scor: number;
  audits: number;
}) {
  const done = new Set<string>();
  if (org.nie && org.nil) done.add("nie-nil");
  if (org.reseauDistant) done.add("reseau-distant");
  if (counts.cpsSessions > 0) done.add("cps");
  if (counts.vitaleReadings > 0 && org.apcvEnabled) done.add("vitale");
  if (org.adrEnabled && counts.vitaleReadings > 0) done.add("adr");
  if (counts.signedFses > 0) {
    done.add("fse");
    done.add("signature");
    done.add("mode-degrade");
  }
  if (counts.lots > 0) done.add("lots");
  if (counts.noemie > 0) done.add("noemie");
  if (org.scorEnabled && counts.scor > 0) done.add("scor");
  if (counts.audits > 0) done.add("journal");
  if (org.softwareVersion) done.add("versioning");
  if (org.facturationEngine !== "kineopolos-sim" || org.cndaMaturity !== "SIMULATION") {
    done.add("moteur");
  }

  return CNDA_REQUIREMENTS.map((req) => ({
    ...req,
    ok: done.has(req.id),
  }));
}
