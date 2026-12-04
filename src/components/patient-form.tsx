"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createPatientAction,
  updatePatientAction,
} from "@/lib/actions/patients";
import { Button, Field, Input, Select, Textarea } from "./ui";

export type PatientFormValues = {
  id?: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  birthDate?: string | null;
  gender?: string | null;
  address?: string | null;
  city?: string | null;
  postalCode?: string | null;
  profession?: string | null;
  doctor?: string | null;
  insurance?: string | null;
  notes?: string | null;
  allergies?: string | null;
  history?: string | null;
  nir?: string | null;
  portalPin?: string | null;
  portalEnabled?: boolean;
};

export function PatientForm({
  initial,
  mode = "create",
}: {
  initial?: PatientFormValues;
  mode?: "create" | "edit";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setError(null);
        setSaved(false);
        startTransition(async () => {
          const res =
            mode === "edit" && initial?.id
              ? await updatePatientAction(initial.id, fd)
              : await createPatientAction(fd);
          if (!res.ok) {
            setError(res.error);
            return;
          }
          setSaved(true);
          router.push(`/patients/${res.patientId}`);
          router.refresh();
        });
      }}
    >
      <div className="sm:col-span-2">
        <p className="section-title mb-1">Identité</p>
      </div>
      <Field label="Prénom">
        <Input name="firstName" required defaultValue={initial?.firstName || ""} />
      </Field>
      <Field label="Nom">
        <Input name="lastName" required defaultValue={initial?.lastName || ""} />
      </Field>
      <Field label="Date de naissance">
        <Input name="birthDate" type="date" defaultValue={initial?.birthDate || ""} />
      </Field>
      <Field label="Genre">
        <Select name="gender" defaultValue={initial?.gender || ""}>
          <option value="">—</option>
          <option value="F">Femme</option>
          <option value="H">Homme</option>
          <option value="A">Autre</option>
        </Select>
      </Field>
      <Field label="Profession">
        <Input name="profession" defaultValue={initial?.profession || ""} />
      </Field>
      <Field label="Adresse">
        <Input name="address" defaultValue={initial?.address || ""} />
      </Field>
      <Field label="Ville">
        <Input name="city" defaultValue={initial?.city || ""} />
      </Field>
      <Field label="Code postal">
        <Input name="postalCode" defaultValue={initial?.postalCode || ""} />
      </Field>

      <div className="sm:col-span-2 pt-2">
        <p className="section-title mb-1">Contact &amp; administratif</p>
      </div>
      <Field label="Email">
        <Input name="email" type="email" defaultValue={initial?.email || ""} />
      </Field>
      <Field label="Téléphone">
        <Input name="phone" defaultValue={initial?.phone || ""} />
      </Field>
      <Field label="Médecin traitant">
        <Input name="doctor" defaultValue={initial?.doctor || ""} />
      </Field>
      <Field label="Mutuelle">
        <Input name="insurance" defaultValue={initial?.insurance || ""} />
      </Field>
      <Field label="NIR (Sécurité sociale)">
        <Input
          name="nir"
          defaultValue={initial?.nir || ""}
          placeholder="1 85 03 75 123 456 78"
        />
      </Field>
      <Field label="PIN portail patient">
        <Input
          name="portalPin"
          defaultValue={initial?.portalPin || ""}
          placeholder="1234"
        />
      </Field>
      <div className="sm:col-span-2">
        <label className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-sm">
          <input
            type="checkbox"
            name="portalEnabled"
            value="1"
            defaultChecked={initial?.portalEnabled ?? true}
            className="h-4 w-4 rounded border-[var(--line)]"
          />
          Accès app patient activé
        </label>
      </div>

      <div className="sm:col-span-2 pt-2">
        <p className="section-title mb-1">Clinique</p>
      </div>
      <div className="sm:col-span-2">
        <Field label="Antécédents">
          <Textarea name="history" rows={3} defaultValue={initial?.history || ""} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Allergies">
          <Input name="allergies" defaultValue={initial?.allergies || ""} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Notes">
          <Textarea name="notes" rows={3} defaultValue={initial?.notes || ""} />
        </Field>
      </div>
      {error ? (
        <p className="sm:col-span-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p className="sm:col-span-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Fiche enregistrée.
        </p>
      ) : null}
      <div className="sm:col-span-2 flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending
            ? "Enregistrement…"
            : mode === "edit"
              ? "Enregistrer les modifications"
              : "Créer le dossier"}
        </Button>
        {mode === "edit" && initial?.id ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.push(`/patients/${initial.id}`)}
          >
            Annuler
          </Button>
        ) : null}
      </div>
    </form>
  );
}
