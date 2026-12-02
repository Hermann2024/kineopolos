import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  Button,
  Field,
  Input,
  PageHeader,
  Panel,
  Select,
  Textarea,
} from "@/components/ui";
import {
  createExerciseAction,
  prescribeExerciseAction,
} from "@/lib/actions/exercises";

export default async function ExercicesPage() {
  const session = await requireSession();
  const [exercises, patients] = await Promise.all([
    prisma.exercise.findMany({
      where: {
        OR: [{ isGlobal: true }, { organizationId: session.organizationId }],
      },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    }),
    prisma.patient.findMany({
      where: { organizationId: session.organizationId },
      orderBy: { lastName: "asc" },
    }),
  ]);

  return (
    <div>
      <PageHeader
        title="Bibliothèque d'exercices"
        subtitle="Programmes de rééducation à prescrire en 2 clics"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
          {exercises.map((ex) => (
            <Panel key={ex.id}>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                {ex.category} · {ex.difficulty}
              </p>
              <h3 className="mt-1 text-lg font-semibold">{ex.title}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {ex.description || ex.instructions}
              </p>
              {ex.duration ? (
                <p className="mt-2 text-xs font-medium text-[var(--ink)]">{ex.duration}</p>
              ) : null}
            </Panel>
          ))}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Panel>
            <h2 className="mb-4 text-lg font-semibold">Prescrire</h2>
            <form action={prescribeExerciseAction} className="space-y-3">
              <Field label="Patient">
                <Select name="patientId" required defaultValue="">
                  <option value="" disabled>
                    Choisir…
                  </option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.lastName} {p.firstName}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Exercice">
                <Select name="exerciseId" required defaultValue="">
                  <option value="" disabled>
                    Choisir…
                  </option>
                  {exercises.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid grid-cols-3 gap-2">
                <Field label="Séries">
                  <Input name="sets" type="number" defaultValue={3} />
                </Field>
                <Field label="Reps">
                  <Input name="reps" defaultValue="10" />
                </Field>
                <Field label="Fréquence">
                  <Input name="frequency" defaultValue="1x/jour" />
                </Field>
              </div>
              <Field label="Consignes">
                <Input name="notes" placeholder="Sans douleur…" />
              </Field>
              <Button type="submit" className="w-full">
                Prescrire
              </Button>
            </form>
          </Panel>

          <Panel>
            <h2 className="mb-4 text-lg font-semibold">Ajouter un exercice</h2>
            <form action={createExerciseAction} className="space-y-3">
              <Field label="Titre">
                <Input name="title" required />
              </Field>
              <Field label="Catégorie">
                <Input name="category" defaultValue="Renforcement" />
              </Field>
              <Field label="Difficulté">
                <Select name="difficulty" defaultValue="Intermédiaire">
                  <option>Débutant</option>
                  <option>Intermédiaire</option>
                  <option>Avancé</option>
                </Select>
              </Field>
              <Field label="Durée / dosage">
                <Input name="duration" placeholder="3×12" />
              </Field>
              <Field label="Description">
                <Textarea name="description" rows={2} />
              </Field>
              <Field label="Instructions">
                <Textarea name="instructions" rows={3} />
              </Field>
              <Button type="submit" className="w-full">
                Enregistrer
              </Button>
            </form>
          </Panel>
        </div>
      </div>
    </div>
  );
}
