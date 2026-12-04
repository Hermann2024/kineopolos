import Link from "next/link";
import { patientLoginAction } from "@/lib/actions/patient-portal";
import { Button, Field, Input, TextLink } from "@/components/ui";

export default function PatientLoginPage() {
  return (
    <div className="public-shell">
      <div className="public-stage">
        <div className="public-topbar">
          <Link href="/" className="public-brand-mark">
            Kiné<span>opolos</span>
          </Link>
        </div>

        <header className="public-hero">
          <p className="public-kicker">Espace patient</p>
          <h1 className="public-hero-title">Kinéopolos</h1>
          <p className="public-hero-lead">
            Suivi de douleur, exercices et messages avec votre kiné.
          </p>
        </header>

        <div className="public-card">
          <h2 className="public-card-title">Connexion</h2>
          <p className="public-card-sub">Email + code PIN fourni par le cabinet.</p>
          <form action={patientLoginAction} className="mt-5 space-y-4">
            <Field label="Email">
              <Input
                name="email"
                type="email"
                required
                defaultValue="lucas.bernard@email.fr"
                autoComplete="email"
              />
            </Field>
            <Field label="Code d'accès (PIN)">
              <Input name="pin" required defaultValue="1234" autoComplete="one-time-code" />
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
        </div>
      </div>
    </div>
  );
}
