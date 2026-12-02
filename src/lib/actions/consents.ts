"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";

export async function createConsentAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const type = String(formData.get("type") || "Consentement éclairé");

  await prisma.consent.create({
    data: {
      patientId,
      organizationId: session.organizationId,
      type,
      status: "PENDING",
      content: String(
        formData.get("content") ||
          "Je consens au traitement proposé et au traitement de mes données de santé dans le cadre de ma prise en charge.",
      ),
    },
  });

  revalidatePath("/consentements");
  revalidatePath(`/patients/${patientId}`);
}

export async function signConsentAction(id: string, signatureName: string) {
  const session = await requireSession();
  await prisma.consent.updateMany({
    where: { id, organizationId: session.organizationId },
    data: {
      status: "SIGNED",
      signedAt: new Date(),
      signatureName,
    },
  });
  revalidatePath("/consentements");
}
