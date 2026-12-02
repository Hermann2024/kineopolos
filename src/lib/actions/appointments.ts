"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { addMinutes } from "date-fns";

export async function createAppointmentAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const practitionerId = String(formData.get("practitionerId") || session.id);
  const date = String(formData.get("date") || "");
  const time = String(formData.get("time") || "");
  const type = String(formData.get("type") || "Séance kiné");
  const notes = String(formData.get("notes") || "");

  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: session.organizationId },
  });

  const startAt = new Date(`${date}T${time}:00`);
  const endAt = addMinutes(startAt, org.sessionDuration);
  const patient = await prisma.patient.findFirst({
    where: { id: patientId, organizationId: session.organizationId },
  });
  if (!patient) {
    throw new Error("Patient introuvable");
  }

  await prisma.appointment.create({
    data: {
      title: `${patient.firstName} ${patient.lastName}`,
      startAt,
      endAt,
      type,
      notes: notes || null,
      status: "SCHEDULED",
      organizationId: session.organizationId,
      patientId: patient.id,
      practitionerId,
    },
  });

  revalidatePath("/agenda");
  revalidatePath("/dashboard");
}

export async function updateAppointmentStatusAction(
  id: string,
  status: "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NOSHOW",
) {
  const session = await requireSession();
  await prisma.appointment.updateMany({
    where: { id, organizationId: session.organizationId },
    data: { status },
  });
  revalidatePath("/agenda");
  revalidatePath("/dashboard");
}

export async function bookPublicAppointmentAction(
  slug: string,
  formData: FormData,
) {
  const org = await prisma.organization.findUnique({ where: { slug } });
  if (!org || !org.bookingOpen) {
    throw new Error("Réservation indisponible");
  }

  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const date = String(formData.get("date") || "");
  const time = String(formData.get("time") || "");

  if (!firstName || !lastName || !date || !time) {
    throw new Error("Veuillez remplir les champs obligatoires");
  }

  let patient = await prisma.patient.findFirst({
    where: {
      organizationId: org.id,
      OR: [
        email ? { email } : undefined,
        phone ? { phone } : undefined,
      ].filter(Boolean) as { email?: string; phone?: string }[],
    },
  });

  if (!patient) {
    patient = await prisma.patient.create({
      data: {
        firstName,
        lastName,
        email: email || null,
        phone: phone || null,
        organizationId: org.id,
      },
    });
  }

  const startAt = new Date(`${date}T${time}:00`);
  const endAt = addMinutes(startAt, org.sessionDuration);
  const practitioner = await prisma.user.findFirst({
    where: { organizationId: org.id, role: { in: ["OWNER", "PRACTITIONER"] } },
  });

  await prisma.appointment.create({
    data: {
      title: `${firstName} ${lastName}`,
      startAt,
      endAt,
      type: "Séance kiné",
      status: "SCHEDULED",
      notes: "Réservation en ligne",
      organizationId: org.id,
      patientId: patient.id,
      practitionerId: practitioner?.id,
    },
  });
}
