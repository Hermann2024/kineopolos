import Link from "next/link";
import { loginAction } from "@/lib/actions/auth";
import { Button, Field, Input, Panel } from "@/components/ui";

export default function LoginPage() {
  return (
    <div className="auth-canvas flex min-h-screen items-center justify-center px-4 py-12">
      <Panel className="w-full max-w-md shadow-[var(--shadow)]">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-[var(--ink)]"
        >
          Kiné<span className="text-[var(--brand)]">opolos</span>
        </Link>
        <div className="mt-5 h-1 w-10 rounded-full bg-[linear-gradient(90deg,var(--brand),var(--accent))]" />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]">
          Connexion
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Accédez à votre cabinet. Démo : demo@kineopolos.fr / demo1234
        </p>
        <form action={loginAction} className="mt-6 space-y-4">
          <Field label="Email">
            <Input name="email" type="email" required defaultValue="demo@kineopolos.fr" />
          </Field>
          <Field label="Mot de passe">
            <Input name="password" type="password" required defaultValue="demo1234" />
          </Field>
          <Button type="submit" className="w-full">
            Se connecter
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-[var(--muted)]">
          Pas encore de compte ?{" "}
          <Link href="/register" className="font-semibold text-[var(--brand)]">
            Créer un cabinet
          </Link>
        </p>
      </Panel>
    </div>
  );
}
