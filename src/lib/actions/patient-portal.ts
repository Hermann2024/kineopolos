"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  createPatientSession,
  destroyPatientSession,
  requirePatientSession,
} from "@/lib/patient-auth";

export async function patientLoginAction(formData: FormData) {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const pin = String(formData.get("pin") || "").trim();

  const patient = await prisma.patient.findFirst({
    where: {
      email,
      portalEnabled: true,
      portalPin: pin,
    },
  });
  if (!patient) {
    throw new Error("Email ou code d'accès incorrect");
  }

  await createPatientSession(patient.id);
  redirect("/patient");
}

export async function patientLogoutAction() {
  await destroyPatientSession();
  redirect("/patient/login");
}

export async function logPainAction(formData: FormData) {
  const session = await requirePatientSession();
  const score = Number(formData.get("score") || 0);
  const note = String(formData.get("note") || "") || null;
  const location = String(formData.get("location") || "") || null;
  if (score < 0 || score > 10) throw new Error("Score invalide");

  await prisma.painLog.create({
    data: {
      patientId: session.id,
      organizationId: session.organizationId,
      score,
      note,
      location,
    },
  });
  revalidatePath("/patient");
}

export async function patientSendMessageAction(formData: FormData) {
  const session = await requirePatientSession();
  const body = String(formData.get("body") || "").trim();
  if (!body) throw new Error("Message vide");

  await prisma.patientMessage.create({
    data: {
      patientId: session.id,
      organizationId: session.organizationId,
      body,
      direction: "INBOUND",
    },
  });
  revalidatePath("/patient");
  revalidatePath("/messages");
}
