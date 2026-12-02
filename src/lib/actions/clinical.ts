"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { CLINICAL_INSTRUMENTS, computeInstrumentScore } from "@/lib/clinical-scores";

export async function saveClinicalScoreAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const instrumentId = String(formData.get("instrument") || "");
  const note = String(formData.get("note") || "") || null;

  const patient = await prisma.patient.findFirst({
    where: { id: patientId, organizationId: session.organizationId },
  });
  if (!patient) throw new Error("Patient introuvable");

  const instrument = CLINICAL_INSTRUMENTS.find((i) => i.id === instrumentId);
  if (!instrument) throw new Error("Instrument inconnu");

  const answers: Record<string, number> = {};
  for (const q of instrument.questions) {
    const raw = formData.get(`q_${q.id}`);
    if (raw !== null && raw !== "") answers[q.id] = Number(raw);
  }

  const computed = computeInstrumentScore(instrumentId, answers);
  if (!computed) throw new Error("Réponses incomplètes");

  await prisma.clinicalScore.create({
    data: {
      organizationId: session.organizationId,
      patientId,
      instrument: instrumentId,
      score: computed.score,
      maxScore: computed.maxScore,
      percent: computed.percent,
      answersJson: JSON.stringify(answers),
      note,
    },
  });

  revalidatePath("/scores");
  revalidatePath(`/patients/${patientId}`);
}

export async function addWaitlistAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const patient = await prisma.patient.findFirst({
    where: { id: patientId, organizationId: session.organizationId },
  });
  if (!patient) throw new Error("Patient introuvable");

  await prisma.waitlistEntry.create({
    data: {
      organizationId: session.organizationId,
      patientId,
      motif: String(formData.get("motif") || "") || null,
      preferredDays: String(formData.get("preferredDays") || "") || null,
      preferredSlots: String(formData.get("preferredSlots") || "") || null,
      priority: Number(formData.get("priority") || 5),
      note: String(formData.get("note") || "") || null,
    },
  });

  revalidatePath("/file-attente");
}

export async function updateWaitlistStatusAction(formData: FormData) {
  const session = await requireSession();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as
    | "WAITING"
    | "OFFERED"
    | "BOOKED"
    | "DECLINED"
    | "EXPIRED";

  await prisma.waitlistEntry.updateMany({
    where: { id, organizationId: session.organizationId },
    data: { status },
  });
  revalidatePath("/file-attente");
}

export async function callCheckInAction(formData: FormData) {
  const session = await requireSession();
  const id = String(formData.get("id") || "");
  await prisma.checkIn.updateMany({
    where: { id, organizationId: session.organizationId },
    data: { status: "CALLED", calledAt: new Date() },
  });
  revalidatePath("/checkin");
}

export async function completeCheckInAction(formData: FormData) {
  const session = await requireSession();
  const id = String(formData.get("id") || "");
  await prisma.checkIn.updateMany({
    where: { id, organizationId: session.organizationId },
    data: { status: "DONE", completedAt: new Date() },
  });
  revalidatePath("/checkin");
}
