import Link from "next/link";
import { patientLoginAction } from "@/lib/actions/patient-portal";
import { Button, Field, Input, Panel, TextLink } from "@/components/ui";

export default function PatientLoginPage() {
  return (
    <div className="auth-canvas flex min-h-screen items-center justify-center px-4 py-12">
      <Panel className="w-full max-w-md">
        <div className="auth-header">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-[var(--ink)]"
          >
            Kiné<span className="text-[var(--brand)]">opolos</span>
          </Link>
          <div className="auth-accent" />
          <h1 className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-[var(--ink)]">
            Espace patient
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Suivi de douleur, exercices et messages avec votre kiné.
          </p>
        </div>
        <form action={patientLoginAction} className="space-y-4">
          <Field label="Email">
            <Input
              name="email"
              type="email"
              required
              defaultValue="lucas.bernard@email.fr"
            />
          </Field>
          <Field label="Code d&apos;accès (PIN)">
            <Input name="pin" required defaultValue="1234" />
          </Field>
          <Button type="submit" className="w-full">
            Entrer
          </Button>
        </form>
        <p className="mt-4 text-xs text-[var(--muted)]">
          Démo patient : lucas.bernard@email.fr · PIN 1234
        </p>
        <p className="mt-3 text-sm">
          <TextLink href="/login">Espace praticien</TextLink>
        </p>
      </Panel>
    </div>
  );
}
