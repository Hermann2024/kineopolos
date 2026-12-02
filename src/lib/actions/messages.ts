"use server";

import { revalidatePath } from "next/cache";
import { addHours, format } from "date-fns";
import { fr } from "date-fns/locale";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { reminderBody, sendMessage } from "@/lib/messaging";
import type { MessageChannel } from "@prisma/client";

export async function sendPatientMessageAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const channel = String(formData.get("channel") || "SMS") as MessageChannel;
  const body = String(formData.get("body") || "").trim();

  const patient = await prisma.patient.findFirst({
    where: { id: patientId, organizationId: session.organizationId },
  });
  if (!patient) throw new Error("Patient introuvable");
  if (!body) throw new Error("Message vide");

  const to =
    channel === "EMAIL"
      ? patient.email
      : patient.phone;
  if (!to) throw new Error("Aucun contact pour ce canal");

  await sendMessage({
    organizationId: session.organizationId,
    patientId: patient.id,
    channel,
    toAddress: to,
    body,
  });

  revalidatePath("/messages");
  revalidatePath(`/patients/${patientId}`);
}

export async function sendRemindersAction() {
  const session = await requireSession();
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: session.organizationId },
  });

  const now = new Date();
  const windowEnd = addHours(now, org.reminderHours || 24);

  const appointments = await prisma.appointment.findMany({
    where: {
      organizationId: org.id,
      reminderSent: false,
      status: { in: ["SCHEDULED", "CONFIRMED"] },
      startAt: { gte: now, lte: windowEnd },
      patientId: { not: null },
    },
    include: { patient: true },
  });

  let sent = 0;
  for (const a of appointments) {
    if (!a.patient?.phone) continue;
    const when = format(a.startAt, "EEEE d MMMM 'à' HH:mm", { locale: fr });
    const channel: MessageChannel = org.whatsappEnabled ? "WHATSAPP" : "SMS";
    await sendMessage({
      organizationId: org.id,
      patientId: a.patient.id,
      channel: org.smsEnabled || org.whatsappEnabled ? channel : "SMS",
      toAddress: a.patient.phone,
      body: reminderBody(a.patient.firstName, org.name, when),
    });
    await prisma.appointment.update({
      where: { id: a.id },
      data: { reminderSent: true },
    });
    sent += 1;
  }

  revalidatePath("/messages");
  revalidatePath("/agenda");
  return; // void for form actions — count via revalidation
}

export async function replyPatientInboxAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const body = String(formData.get("body") || "").trim();
  if (!body) throw new Error("Message vide");

  await prisma.patientMessage.create({
    data: {
      organizationId: session.organizationId,
      patientId,
      body,
      direction: "OUTBOUND",
    },
  });
  revalidatePath("/messages");
  revalidatePath(`/patients/${patientId}`);
}
