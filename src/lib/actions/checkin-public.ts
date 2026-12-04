"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { startOfDay, endOfDay } from "date-fns";
import { toLocalDateInput } from "@/lib/utils";

export async function publicCheckInAction(formData: FormData) {
  const slug = String(formData.get("slug") || "");
  const lastName = String(formData.get("lastName") || "").trim();
  const birthDate = String(formData.get("birthDate") || "");
  const phone = String(formData.get("phone") || "").trim();

  const org = await prisma.organization.findUnique({ where: { slug } });
  if (!org) return { ok: false as const, error: "Cabinet introuvable" };

  const patients = await prisma.patient.findMany({
    where: {
      organizationId: org.id,
      lastName: { equals: lastName },
    },
  });

  let patient =
    patients.find((p) => {
      if (birthDate && p.birthDate) {
        return toLocalDateInput(p.birthDate) === birthDate;
      }
      if (phone && p.phone) {
        return p.phone.replace(/\s/g, "").endsWith(phone.replace(/\s/g, "").slice(-8));
      }
      return patients.length === 1;
    }) || null;

  if (!patient && patients.length === 1) patient = patients[0];
  if (!patient) {
    return {
      ok: false as const,
      error: "Patient non reconnu. Vérifiez le nom / date de naissance.",
    };
  }

  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());

  const existing = await prisma.checkIn.findFirst({
    where: {
      organizationId: org.id,
      patientId: patient.id,
      checkedInAt: { gte: todayStart, lte: todayEnd },
      status: { in: ["WAITING", "CALLED", "IN_SESSION"] },
    },
  });
  if (existing) {
    return {
      ok: true as const,
      message: `${patient.firstName}, vous êtes déjà enregistré(e). Patientez en salle.`,
    };
  }

  const appointment = await prisma.appointment.findFirst({
    where: {
      organizationId: org.id,
      patientId: patient.id,
      startAt: { gte: todayStart, lte: todayEnd },
      status: { in: ["SCHEDULED", "CONFIRMED"] },
    },
    orderBy: { startAt: "asc" },
  });

  await prisma.checkIn.create({
    data: {
      organizationId: org.id,
      patientId: patient.id,
      appointmentId: appointment?.id,
      status: "WAITING",
    },
  });

  if (appointment && appointment.status === "SCHEDULED") {
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { status: "CONFIRMED" },
    });
  }

  revalidatePath("/checkin");
  return {
    ok: true as const,
    message: `Bienvenue ${patient.firstName} ! Vous êtes enregistré(e) en salle d’attente.`,
  };
}
