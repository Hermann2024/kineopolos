"use client";

import { useState, useTransition } from "react";
import { updateProfileAction } from "@/lib/actions/settings";
import { Button, Field, Input, Panel } from "./ui";

const COLORS = ["#0D7377", "#2A9D8F", "#E9B44C", "#E76F51", "#264653", "#457B9D"];

export function ProfileForm({
  initial,
}: {
  initial: {
    firstName: string;
    lastName: string;
    email: string;
    color: string;
    role: string;
    organizationName: string;
    plan: string;
  };
}) {
  const [pending, startTransition] = useTransition();
  const [color, setColor] = useState(initial.color || COLORS[0]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const initials = `${initial.firstName[0] || ""}${initial.lastName[0] || ""}`.toUpperCase();

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <Panel className="h-fit text-center">
        <div
          className="avatar-ring mx-auto flex h-24 w-24 items-center justify-center rounded-full text-2xl font-bold text-white"
          style={{ backgroundColor: color }}
        >
          {initials}
        </div>
        <h2 className="mt-4 font-[family-name:var(--font-display)] text-2xl">
          {initial.firstName} {initial.lastName}
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">{initial.email}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <span className="rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-dark)]">
            {initial.role}
          </span>
          <span className="rounded-full bg-[var(--mist)] px-3 py-1 text-xs font-semibold">
            Plan {initial.plan}
          </span>
        </div>
        <p className="mt-4 text-xs text-[var(--muted)]">{initial.organizationName}</p>
      </Panel>

      <Panel>
        <h2 className="mb-1 text-lg font-semibold">Informations personnelles</h2>
        <p className="mb-5 text-sm text-[var(--muted)]">
          Ces infos apparaissent dans l’agenda, les séances et le header.
        </p>
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            fd.set("color", color);
            setError(null);
            setMessage(null);
            startTransition(async () => {
              const res = await updateProfileAction(fd);
              if (!res.ok) setError(res.error);
              else setMessage("Profil mis à jour.");
            });
          }}
        >
          <Field label="Prénom">
            <Input name="firstName" required defaultValue={initial.firstName} />
          </Field>
          <Field label="Nom">
            <Input name="lastName" required defaultValue={initial.lastName} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Email de connexion">
              <Input name="email" type="email" required defaultValue={initial.email} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <p className="mb-2 text-sm font-medium">Couleur agenda</p>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="h-9 w-9 rounded-full border-2 transition"
                  style={{
                    backgroundColor: c,
                    borderColor: color === c ? "var(--ink)" : "transparent",
                    transform: color === c ? "scale(1.08)" : undefined,
                  }}
                  aria-label={`Couleur ${c}`}
                />
              ))}
            </div>
          </div>
          <Field label="Nouveau mot de passe" hint="Laisser vide pour ne pas changer">
            <Input name="password" type="password" autoComplete="new-password" />
          </Field>
          <Field label="Confirmer le mot de passe">
            <Input name="passwordConfirm" type="password" autoComplete="new-password" />
          </Field>
          {error ? (
            <p className="sm:col-span-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}
          {message ? (
            <p className="sm:col-span-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              {message}
            </p>
          ) : null}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Enregistrement…" : "Enregistrer mon profil"}
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
