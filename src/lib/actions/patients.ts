"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";

const patientSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  gender: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  postalCode: z.string().optional(),
  profession: z.string().optional(),
  doctor: z.string().optional(),
  insurance: z.string().optional(),
  notes: z.string().optional(),
  allergies: z.string().optional(),
  history: z.string().optional(),
  birthDate: z.string().optional(),
  nir: z.string().optional(),
  portalPin: z.string().optional(),
  portalEnabled: z.boolean().optional(),
});

function formToPatient(formData: FormData) {
  return patientSchema.parse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email") || "",
    phone: formData.get("phone") || "",
    gender: formData.get("gender") || "",
    address: formData.get("address") || "",
    city: formData.get("city") || "",
    postalCode: formData.get("postalCode") || "",
    profession: formData.get("profession") || "",
    doctor: formData.get("doctor") || "",
    insurance: formData.get("insurance") || "",
    notes: formData.get("notes") || "",
    allergies: formData.get("allergies") || "",
    history: formData.get("history") || "",
    birthDate: formData.get("birthDate") || "",
    nir: formData.get("nir") || "",
    portalPin: formData.get("portalPin") || "",
    portalEnabled: formData.get("portalEnabled") === "1",
  });
}

export async function createPatientAction(formData: FormData) {
  const session = await requireSession();
  try {
    const data = formToPatient(formData);
    const patient = await prisma.patient.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || null,
        phone: data.phone || null,
        gender: data.gender || null,
        address: data.address || null,
        city: data.city || null,
        postalCode: data.postalCode || null,
        profession: data.profession || null,
        doctor: data.doctor || null,
        insurance: data.insurance || null,
        notes: data.notes || null,
        allergies: data.allergies || null,
        history: data.history || null,
        birthDate: data.birthDate ? new Date(data.birthDate) : null,
        nir: data.nir || null,
        portalPin: data.portalPin || null,
        portalEnabled: data.portalEnabled ?? true,
        organizationId: session.organizationId,
      },
    });

    revalidatePath("/patients");
    return { ok: true as const, patientId: patient.id };
  } catch (e) {
    const message =
      e instanceof z.ZodError
        ? "Vérifiez les champs obligatoires (prénom, nom, email)."
        : "Impossible de créer le patient.";
    return { ok: false as const, error: message };
  }
}

export async function updatePatientAction(patientId: string, formData: FormData) {
  const session = await requireSession();
  try {
    const data = formToPatient(formData);
    const result = await prisma.patient.updateMany({
      where: { id: patientId, organizationId: session.organizationId },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || null,
        phone: data.phone || null,
        gender: data.gender || null,
        address: data.address || null,
        city: data.city || null,
        postalCode: data.postalCode || null,
        profession: data.profession || null,
        doctor: data.doctor || null,
        insurance: data.insurance || null,
        notes: data.notes || null,
        allergies: data.allergies || null,
        history: data.history || null,
        birthDate: data.birthDate ? new Date(data.birthDate) : null,
        nir: data.nir || null,
        portalPin: data.portalPin || null,
        portalEnabled: data.portalEnabled ?? true,
      },
    });

    if (result.count === 0) {
      return { ok: false as const, error: "Patient introuvable" };
    }

    revalidatePath(`/patients/${patientId}`);
    revalidatePath("/patients");
    return { ok: true as const, patientId };
  } catch (e) {
    const message =
      e instanceof z.ZodError
        ? "Vérifiez les champs (email invalide ?)."
        : "Impossible d’enregistrer la fiche.";
    return { ok: false as const, error: message };
  }
}

export async function deletePatientAction(patientId: string) {
  const session = await requireSession();
  await prisma.patient.deleteMany({
    where: { id: patientId, organizationId: session.organizationId },
  });
  revalidatePath("/patients");
  redirect("/patients");
}
