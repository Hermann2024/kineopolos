"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";

export async function createExerciseAction(formData: FormData) {
  const session = await requireSession();
  await prisma.exercise.create({
    data: {
      title: String(formData.get("title") || ""),
      category: String(formData.get("category") || "Général"),
      description: String(formData.get("description") || "") || null,
      instructions: String(formData.get("instructions") || "") || null,
      duration: String(formData.get("duration") || "") || null,
      difficulty: String(formData.get("difficulty") || "Intermédiaire"),
      organizationId: session.organizationId,
      isGlobal: false,
    },
  });
  revalidatePath("/exercices");
}

export async function prescribeExerciseAction(formData: FormData) {
  const session = await requireSession();
  const patientId = String(formData.get("patientId") || "");
  const exerciseId = String(formData.get("exerciseId") || "");

  await prisma.exercisePrescription.create({
    data: {
      patientId,
      exerciseId,
      organizationId: session.organizationId,
      sets: Number(formData.get("sets") || 3),
      reps: String(formData.get("reps") || "10"),
      frequency: String(formData.get("frequency") || "1x/jour"),
      notes: String(formData.get("notes") || "") || null,
    },
  });

  revalidatePath(`/patients/${patientId}`);
  revalidatePath("/exercices");
}
