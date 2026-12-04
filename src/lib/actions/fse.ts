"use server";

import { createHash } from "crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { NGAP_ACTS, actAmount, splitAmounts } from "@/lib/ngap";
import { auditCnda } from "@/lib/cnda";
import { toLocalDateInput } from "@/lib/utils";
import type { FseMode } from "@prisma/client";

function revalidateSesam() {
  revalidatePath("/sesam-vitale");
}

async function nextFseNumber(organizationId: string) {
  const year = new Date().getFullYear();
  const count = await prisma.fse.count({ where: { organizationId } });
  return `FSE-${year}-${String(count + 1).padStart(4, "0")}`;
}

async function nextLotNumber(organizationId: string) {
  const year = new Date().getFullYear();
  const count = await prisma.transmissionLot.count({ where: { organizationId } });
  return `LOT-${year}-${String(count + 1).padStart(3, "0")}`;
}

export async function connectCpsAction() {
  const session = await requireSession();
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: session.organizationId },
  });

  await prisma.cpsSession.updateMany({
    where: { organizationId: org.id, userId: session.id, active: true },
    data: { active: false, disconnectedAt: new Date() },
  });

  const cps = await prisma.cpsSession.create({
    data: {
      organizationId: org.id,
      userId: session.id,
      serial: `CPS-SIM-${session.id.slice(-6).toUpperCase()}`,
      holderName: `${session.firstName} ${session.lastName}`,
      rpps: org.rpps || "10003123456",
      adeli: org.adeli || "759312345",
      specialty: "Masseur-kinésithérapeute",
      active: true,
    },
  });

  await auditCnda({
    organizationId: org.id,
    userId: session.id,
    action: "CPS_CONNECT",
    entityType: "CpsSession",
    entityId: cps.id,
    detail: `Session CPS ${cps.serial} (simulation lecteur — brancher stack agréée)`,
  });

  revalidateSesam();
}

export async function disconnectCpsAction() {
  const session = await requireSession();
  await prisma.cpsSession.updateMany({
    where: {
      organizationId: session.organizationId,
      userId: session.id,
      active: true,
    },
    data: { active: false, disconnectedAt: new Date() },
  });
  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "CPS_DISCONNECT",
    entityType: "CpsSession",
    detail: "Déconnexion CPS",
  });
  revalidateSesam();
}

export async function readVitaleAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const source = String(formData.get("source") || "CARTE");

  const patient = await prisma.patient.findFirst({
    where: { id: patientId, organizationId: session.organizationId },
  });
  if (!patient) throw new Error("Patient introuvable");
  if (!patient.nir && source !== "DEGRADE") {
    throw new Error("NIR manquant — renseignez le NIR ou utilisez le mode dégradé");
  }

  const nir = patient.nir || `DEG${Date.now().toString().slice(-10)}`;
  const reading = await prisma.vitaleReading.create({
    data: {
      organizationId: session.organizationId,
      patientId: patient.id,
      source,
      nir,
      birthDate: patient.birthDate ? toLocalDateInput(patient.birthDate) : null,
      quality: "Assuré",
      regime: "01",
      caisse: "751",
      centreGestion: "000",
      droitsOuverts: source !== "DEGRADE",
      amcPresent: Boolean(patient.insurance),
      amcName: patient.insurance || null,
      amcContract: patient.insurance ? `AMC-${patient.id.slice(-6)}` : null,
      rawJson: JSON.stringify({
        simulated: true,
        source,
        note: "Remplacer par API lecture Vitale / ApCV du moteur agréé",
      }),
    },
  });

  await prisma.patient.update({
    where: { id: patient.id },
    data: { nir },
  });

  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "VITALE_READ",
    entityType: "VitaleReading",
    entityId: reading.id,
    detail: `Lecture ${source} NIR ${nir}`,
  });

  revalidateSesam();
}

export async function createFseAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const code = String(formData.get("code") || "AMS");
  const quantity = Number(formData.get("quantity") || 1);
  const prescriptionRef = String(formData.get("prescriptionRef") || "") || null;
  const mode = (String(formData.get("mode") || "NORMAL") as FseMode) || "NORMAL";
  const careDate = String(formData.get("careDate") || "");

  const cps = await prisma.cpsSession.findFirst({
    where: {
      organizationId: session.organizationId,
      userId: session.id,
      active: true,
    },
  });
  if (!cps) throw new Error("CPS requise : connectez votre carte CPS avant de créer une FSE");

  const patient = await prisma.patient.findFirst({
    where: { id: patientId, organizationId: session.organizationId },
  });
  if (!patient) throw new Error("Patient introuvable");

  const reading = await prisma.vitaleReading.findFirst({
    where: { patientId, organizationId: session.organizationId },
    orderBy: { readAt: "desc" },
  });
  if (!reading && mode !== "DEGRADE") {
    throw new Error("Lecture Vitale/ADR requise (ou passez en mode dégradé)");
  }

  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: session.organizationId },
  });
  const act = NGAP_ACTS.find((a) => a.code === code) || NGAP_ACTS[0];
  const total = actAmount(act, quantity);
  const split = splitAmounts(total);
  const actsJson = JSON.stringify([
    {
      ...act,
      quantity,
      amount: total,
      dateSoins: careDate || toLocalDateInput(new Date()),
    },
  ]);

  const fse = await prisma.fse.create({
    data: {
      number: await nextFseNumber(session.organizationId),
      status: reading?.droitsOuverts ? "DROITS_OK" : "DRAFT",
      mode,
      actsJson,
      ...split,
      nir: reading?.nir || patient.nir,
      regime: reading?.regime || "01",
      careDate: careDate ? new Date(careDate) : new Date(),
      prescriptionRef,
      prescriptionDate: prescriptionRef ? new Date() : null,
      amcContract: reading?.amcContract || null,
      cpsSerial: cps.serial,
      droitsJson: reading?.rawJson || null,
      vitaleReadingId: reading?.id || null,
      softwareVersion: org.softwareVersion,
      organizationId: session.organizationId,
      patientId,
      practitionerId: session.id,
    },
  });

  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "FSE_CREATE",
    entityType: "Fse",
    entityId: fse.id,
    detail: `${fse.number} ${code}×${quantity} mode ${mode}`,
  });

  revalidateSesam();
}

export async function signFseAction(id: string) {
  const session = await requireSession();
  const cps = await prisma.cpsSession.findFirst({
    where: {
      organizationId: session.organizationId,
      userId: session.id,
      active: true,
    },
  });
  if (!cps) throw new Error("CPS inactive — signature impossible");

  const fse = await prisma.fse.findFirst({
    where: { id, organizationId: session.organizationId },
  });
  if (!fse) throw new Error("FSE introuvable");
  if (!["DRAFT", "DROITS_OK", "REJECTED"].includes(fse.status)) {
    throw new Error("Statut FSE non signable");
  }

  const signatureHash = createHash("sha256")
    .update(`${fse.number}|${cps.serial}|${fse.totalAmount}|${Date.now()}`)
    .digest("hex");

  await prisma.fse.update({
    where: { id },
    data: {
      status: "SIGNED",
      signedAt: new Date(),
      signatureHash,
      cpsSerial: cps.serial,
    },
  });

  await prisma.fse.update({
    where: { id },
    data: { status: "READY" },
  });

  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "FSE_SIGN",
    entityType: "Fse",
    entityId: id,
    detail: `Signature CPS ${cps.serial}`,
  });

  revalidateSesam();
}

export async function addFseToLotAction(id: string) {
  const session = await requireSession();
  const fse = await prisma.fse.findFirst({
    where: { id, organizationId: session.organizationId, status: "READY" },
  });
  if (!fse) throw new Error("FSE non prête pour lot");

  let lot = await prisma.transmissionLot.findFirst({
    where: { organizationId: session.organizationId, status: "OPEN" },
    orderBy: { createdAt: "desc" },
  });
  if (!lot) {
    lot = await prisma.transmissionLot.create({
      data: {
        number: await nextLotNumber(session.organizationId),
        organizationId: session.organizationId,
        status: "OPEN",
      },
    });
  }

  await prisma.fse.update({
    where: { id },
    data: { lotId: lot.id, status: "IN_LOT" },
  });
  await prisma.transmissionLot.update({
    where: { id: lot.id },
    data: {
      fseCount: { increment: 1 },
      totalAmount: { increment: fse.totalAmount },
    },
  });

  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "FSE_ADD_LOT",
    entityType: "Fse",
    entityId: id,
    detail: `Ajoutée au lot ${lot.number}`,
  });

  revalidateSesam();
}

export async function transmitLotAction(lotId: string) {
  const session = await requireSession();
  const lot = await prisma.transmissionLot.findFirst({
    where: { id: lotId, organizationId: session.organizationId },
    include: { fses: true },
  });
  if (!lot || lot.fseCount === 0) throw new Error("Lot vide ou introuvable");

  await prisma.transmissionLot.update({
    where: { id: lotId },
    data: {
      status: "TRANSMITTING",
      closedAt: new Date(),
      transmittedAt: new Date(),
    },
  });
  await prisma.fse.updateMany({
    where: { lotId },
    data: { status: "TRANSMITTING", transmittedAt: new Date() },
  });

  await new Promise((r) => setTimeout(r, 500));

  // Simulation retour NOEMIE lot
  const rejectedIds = new Set(
    lot.fses.filter(() => Math.random() < 0.08).map((f) => f.id),
  );

  for (const fse of lot.fses) {
    if (rejectedIds.has(fse.id)) {
      await prisma.fse.update({
        where: { id: fse.id },
        data: {
          status: "REJECTED",
          rejectionReason: "NOEMIE 50 — Anomalie droits AMO (simulation)",
          noemieCode: "50",
        },
      });
      await prisma.noemieReturn.create({
        data: {
          organizationId: session.organizationId,
          fseId: fse.id,
          lotId: lot.id,
          code: "50",
          label: "Rejet AMO",
          detail: "Anomalie droits ou NIR (simulation moteur)",
        },
      });
    } else {
      await prisma.fse.update({
        where: { id: fse.id },
        data: {
          status: "ACCEPTED",
          acceptedAt: new Date(),
          noemieCode: "00",
          rejectionReason: null,
        },
      });
      await prisma.noemieReturn.create({
        data: {
          organizationId: session.organizationId,
          fseId: fse.id,
          lotId: lot.id,
          code: "00",
          label: "Accepté",
          detail: "Accusé NOEMIE OK (simulation)",
        },
      });
    }
  }

  const partial = rejectedIds.size > 0 && rejectedIds.size < lot.fses.length;
  await prisma.transmissionLot.update({
    where: { id: lotId },
    data: {
      status:
        rejectedIds.size === 0
          ? "ACKNOWLEDGED"
          : rejectedIds.size === lot.fses.length
            ? "REJECTED"
            : "PARTIAL",
      ackAt: new Date(),
      ackCode: partial ? "PARTIAL" : rejectedIds.size ? "REJECTED" : "ACK",
    },
  });

  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "LOT_TRANSMIT",
    entityType: "TransmissionLot",
    entityId: lotId,
    detail: `Télétransmission ${lot.number} — ${lot.fseCount} FSE`,
  });

  revalidateSesam();
}

export async function markFsePaidAmoAction(id: string) {
  const session = await requireSession();
  await prisma.fse.updateMany({
    where: { id, organizationId: session.organizationId, status: "ACCEPTED" },
    data: { status: "PAID_AMO" },
  });
  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "FSE_PAID_AMO",
    entityType: "Fse",
    entityId: id,
  });
  revalidateSesam();
}

export async function attachScorAction(formData: FormData) {
  const session = await requireSession();
  const fseId = String(formData.get("fseId") || "");
  const type = String(formData.get("type") || "Ordonnance");
  const fileName = String(formData.get("fileName") || "ordonnance.pdf");

  const fse = await prisma.fse.findFirst({
    where: { id: fseId, organizationId: session.organizationId },
  });
  if (!fse) throw new Error("FSE introuvable");

  const doc = await prisma.scorDocument.create({
    data: {
      organizationId: session.organizationId,
      patientId: fse.patientId,
      fseId: fse.id,
      type,
      fileName,
      status: "ATTACHED",
      notes: "Pièce justificative SCOR (fichier simulé — brancher stockage HDS)",
    },
  });

  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "SCOR_ATTACH",
    entityType: "ScorDocument",
    entityId: doc.id,
    detail: `${type} sur ${fse.number}`,
  });

  revalidateSesam();
}

export async function sendScorAction(id: string) {
  const session = await requireSession();
  await prisma.scorDocument.updateMany({
    where: { id, organizationId: session.organizationId },
    data: { status: "SENT", sentAt: new Date() },
  });
  await new Promise((r) => setTimeout(r, 200));
  await prisma.scorDocument.updateMany({
    where: { id, organizationId: session.organizationId },
    data: { status: "ACCEPTED" },
  });
  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "SCOR_SEND",
    entityType: "ScorDocument",
    entityId: id,
  });
  revalidateSesam();
}

export async function updateCndaIdentityAction(formData: FormData) {
  const session = await requireSession();
  await prisma.organization.update({
    where: { id: session.organizationId },
    data: {
      nie: String(formData.get("nie") || "") || null,
      nil: String(formData.get("nil") || "") || null,
      cndaAgreementNo: String(formData.get("cndaAgreementNo") || "") || null,
      softwareVersion: String(formData.get("softwareVersion") || "1.0.0-cnda"),
      facturationEngine: String(formData.get("facturationEngine") || "kineopolos-sim"),
      reseauDistant: formData.get("reseauDistant") === "on",
      scorEnabled: formData.get("scorEnabled") === "on",
      apcvEnabled: formData.get("apcvEnabled") === "on",
      adrEnabled: formData.get("adrEnabled") === "on",
    },
  });
  await auditCnda({
    organizationId: session.organizationId,
    userId: session.id,
    action: "CNDA_IDENTITY_UPDATE",
    entityType: "Organization",
    entityId: session.organizationId,
  });
  revalidateSesam();
}
