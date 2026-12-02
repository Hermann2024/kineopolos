"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";

async function nextInvoiceNumber(organizationId: string) {
  const year = new Date().getFullYear();
  const count = await prisma.invoice.count({ where: { organizationId } });
  return `FAC-${year}-${String(count + 1).padStart(3, "0")}`;
}

export async function createInvoiceAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const amount = Number(formData.get("amount") || 0);
  const description = String(formData.get("description") || "Séance de kinésithérapie");
  const status = String(formData.get("status") || "DRAFT") as
    | "DRAFT"
    | "SENT"
    | "PAID";

  const patient = await prisma.patient.findFirst({
    where: { id: patientId, organizationId: session.organizationId },
  });
  if (!patient || !amount) {
    throw new Error("Données invalides");
  }

  await prisma.invoice.create({
    data: {
      number: await nextInvoiceNumber(session.organizationId),
      amount,
      description,
      status,
      paidAt: status === "PAID" ? new Date() : null,
      paymentMethod: status === "PAID" ? String(formData.get("paymentMethod") || "CB") : null,
      organizationId: session.organizationId,
      patientId,
      practitionerId: session.id,
    },
  });

  revalidatePath("/factures");
  revalidatePath("/dashboard");
}

export async function markInvoicePaidAction(id: string, method = "CB") {
  const session = await requireSession();
  await prisma.invoice.updateMany({
    where: { id, organizationId: session.organizationId },
    data: { status: "PAID", paidAt: new Date(), paymentMethod: method },
  });
  revalidatePath("/factures");
  revalidatePath("/dashboard");
}
