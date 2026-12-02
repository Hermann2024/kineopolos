"use client";

import { useState, useTransition } from "react";
import { useParams } from "next/navigation";
import { publicCheckInAction } from "@/lib/actions/checkin-public";
import { Button, Field, Input, Panel } from "@/components/ui";

export default function SalleCheckInPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="app-canvas flex min-h-screen items-center justify-center px-4 py-10">
      <Panel className="w-full max-w-md">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
          Check-in
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl">
          Salle d’attente
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Indiquez votre nom pour signaler votre arrivée au cabinet.
        </p>

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            fd.set("slug", slug);
            start(async () => {
              setError(null);
              setMessage(null);
              const res = await publicCheckInAction(fd);
              if (res.ok) setMessage(res.message);
              else setError(res.error);
            });
          }}
        >
          <Field label="Nom de famille">
            <Input name="lastName" required placeholder="Durand" autoComplete="family-name" />
          </Field>
          <Field label="Date de naissance">
            <Input name="birthDate" type="date" />
          </Field>
          <Field label="Téléphone (si besoin)">
            <Input name="phone" type="tel" placeholder="06…" />
          </Field>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Enregistrement…" : "Je suis arrivé(e)"}
          </Button>
        </form>

        {message ? (
          <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {message}
          </p>
        ) : null}
        {error ? (
          <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        ) : null}
      </Panel>
    </div>
  );
}
