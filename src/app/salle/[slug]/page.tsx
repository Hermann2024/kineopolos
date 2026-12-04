"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useParams } from "next/navigation";
import { publicCheckInAction } from "@/lib/actions/checkin-public";
import { Button, Callout, Field, Input } from "@/components/ui";

export default function SalleCheckInPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="public-shell">
      <div className="public-stage">
        <div className="public-topbar">
          <Link href="/" className="public-brand-mark">
            Kiné<span>opolos</span>
          </Link>
        </div>

        <header className="public-hero">
          <p className="public-kicker">Check-in</p>
          <h1 className="public-hero-title">Salle d’attente</h1>
          <p className="public-hero-lead">
            Indiquez votre nom pour signaler votre arrivée au cabinet.
          </p>
        </header>

        <div className="public-card">
          <h2 className="public-card-title">Je suis arrivé(e)</h2>
          <p className="public-card-sub">Nom de famille obligatoire · date ou téléphone en secours.</p>

          <form
            className="mt-5 space-y-4"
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
              <Input name="phone" type="tel" placeholder="06…" autoComplete="tel" />
            </Field>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Enregistrement…" : "Je suis arrivé(e)"}
            </Button>
          </form>

          {message ? (
            <Callout tone="success" className="mt-4">
              {message}
            </Callout>
          ) : null}
          {error ? (
            <Callout tone="danger" className="mt-4">
              {error}
            </Callout>
          ) : null}
        </div>
      </div>
    </div>
  );
}
