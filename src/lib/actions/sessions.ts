"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";

export async function createSessionNoteAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const patient = await prisma.patient.findFirst({
    where: { id: patientId, organizationId: session.organizationId },
  });
  if (!patient) {
    return { ok: false as const, error: "Patient introuvable" };
  }

  const rawDate = String(formData.get("date") || "");
  const date = rawDate ? new Date(rawDate) : new Date();
  if (Number.isNaN(date.getTime())) {
    return { ok: false as const, error: "Date invalide" };
  }

  const note = await prisma.session.create({
    data: {
      patientId,
      organizationId: session.organizationId,
      practitionerId: session.id,
      date,
      duration: Number(formData.get("duration") || 30),
      motif: String(formData.get("motif") || "") || null,
      anamnese: String(formData.get("anamnese") || "") || null,
      assessment: String(formData.get("assessment") || "") || null,
      treatment: String(formData.get("treatment") || "") || null,
      techniques: String(formData.get("techniques") || "") || null,
      evolution: String(formData.get("evolution") || "") || null,
      painScore: formData.get("painScore")
        ? Number(formData.get("painScore"))
        : null,
      goals: String(formData.get("goals") || "") || null,
      nextSteps: String(formData.get("nextSteps") || "") || null,
    },
  });

  const markers = String(formData.get("markers") || "");
  if (markers && markers !== "[]") {
    await prisma.bodyChart.create({
      data: {
        patientId,
        sessionId: note.id,
        markers,
        side: String(formData.get("side") || "front"),
        notes: String(formData.get("bodyNotes") || "") || null,
      },
    });
  }

  revalidatePath("/seances");
  revalidatePath(`/patients/${patientId}`);
  return { ok: true as const, patientId };
}
