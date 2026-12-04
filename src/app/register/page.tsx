import Link from "next/link";
import { registerAction } from "@/lib/actions/auth";
import { Button, Field, Input, Panel } from "@/components/ui";

export default function RegisterPage() {
  return (
    <div className="auth-canvas flex min-h-screen items-center justify-center px-4 py-12">
      <Panel className="w-full max-w-lg shadow-[var(--shadow)]">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-[var(--ink)]"
        >
          Kiné<span className="text-[var(--brand)]">opolos</span>
        </Link>
        <div className="mt-5 h-1 w-10 rounded-full bg-[linear-gradient(90deg,var(--brand),var(--accent))]" />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]">
          Créer votre cabinet
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Essai gratuit 14 jours · plan Solo activable ensuite
        </p>
        <form action={registerAction} className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Prénom">
            <Input name="firstName" required />
          </Field>
          <Field label="Nom">
            <Input name="lastName" required />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Nom du cabinet">
              <Input name="cabinetName" required placeholder="Cabinet Kinésphère" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Email professionnel">
              <Input name="email" type="email" required />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Mot de passe">
              <Input name="password" type="password" minLength={6} required />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" className="w-full">
              Lancer mon essai
            </Button>
          </div>
        </form>
        <p className="mt-4 text-center text-sm text-[var(--muted)]">
          Déjà inscrit ?{" "}
          <Link href="/login" className="font-semibold text-[var(--brand)]">
            Se connecter
          </Link>
        </p>
      </Panel>
    </div>
  );
}
