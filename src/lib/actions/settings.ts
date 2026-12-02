"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import type { Plan } from "@prisma/client";

export async function updateCabinetAction(formData: FormData) {
  const session = await requireSession();
  await prisma.organization.update({
    where: { id: session.organizationId },
    data: {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || "") || null,
      phone: String(formData.get("phone") || "") || null,
      address: String(formData.get("address") || "") || null,
      city: String(formData.get("city") || "") || null,
      postalCode: String(formData.get("postalCode") || "") || null,
      siret: String(formData.get("siret") || "") || null,
      rpps: String(formData.get("rpps") || "") || null,
      adeli: String(formData.get("adeli") || "") || null,
      sessionPrice: Number(formData.get("sessionPrice") || 55),
      sessionDuration: Number(formData.get("sessionDuration") || 30),
      bookingOpen: formData.get("bookingOpen") === "on",
    },
  });
  revalidatePath("/parametres");
  revalidatePath("/dashboard");
  return { ok: true as const };
}

export async function updateProfileAction(formData: FormData) {
  const session = await requireSession();
  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const color = String(formData.get("color") || "#0D7377");
  const password = String(formData.get("password") || "");
  const passwordConfirm = String(formData.get("passwordConfirm") || "");

  if (!firstName || !lastName || !email) {
    return { ok: false as const, error: "Prénom, nom et email sont obligatoires." };
  }

  const existing = await prisma.user.findFirst({
    where: { email, NOT: { id: session.id } },
  });
  if (existing) {
    return { ok: false as const, error: "Cet email est déjà utilisé." };
  }

  if (password) {
    if (password.length < 8) {
      return { ok: false as const, error: "Mot de passe : 8 caractères minimum." };
    }
    if (password !== passwordConfirm) {
      return { ok: false as const, error: "La confirmation du mot de passe ne correspond pas." };
    }
  }

  await prisma.user.update({
    where: { id: session.id },
    data: {
      firstName,
      lastName,
      email,
      color,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
    },
  });

  revalidatePath("/profil");
  revalidatePath("/dashboard");
  revalidatePath("/agenda");
  return { ok: true as const };
}

export async function changePlanAction(plan: Plan) {
  const session = await requireSession();
  await prisma.organization.update({
    where: { id: session.organizationId },
    data: { plan },
  });
  revalidatePath("/parametres");
  revalidatePath("/dashboard");
}
