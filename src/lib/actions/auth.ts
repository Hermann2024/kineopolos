"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  createSession,
  destroySession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { addDays } from "date-fns";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  cabinetName: z.string().min(2),
});

export async function loginAction(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    throw new Error("Identifiants invalides");
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    throw new Error("Email ou mot de passe incorrect");
  }

  await createSession(user.id);
  redirect("/dashboard");
}

export async function registerAction(formData: FormData) {
  const parsed = registerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
    cabinetName: formData.get("cabinetName"),
  });
  if (!parsed.success) {
    throw new Error("Veuillez remplir tous les champs correctement");
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("Un compte existe déjà avec cet email");
  }

  let slug = slugify(parsed.data.cabinetName);
  const slugTaken = await prisma.organization.findUnique({ where: { slug } });
  if (slugTaken) slug = `${slug}-${Date.now().toString(36)}`;

  const passwordHash = await hashPassword(parsed.data.password);
  const org = await prisma.organization.create({
    data: {
      name: parsed.data.cabinetName,
      slug,
      plan: "ESSAI",
      trialEndsAt: addDays(new Date(), 14),
      users: {
        create: {
          email,
          passwordHash,
          firstName: parsed.data.firstName,
          lastName: parsed.data.lastName,
          role: "OWNER",
        },
      },
      rooms: {
        create: [{ name: "Salle 1" }],
      },
    },
    include: { users: true },
  });

  await createSession(org.users[0].id);
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
