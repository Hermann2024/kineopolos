import Link from "next/link";
import { requirePatientSession } from "@/lib/patient-auth";
import { patientLogoutAction } from "@/lib/actions/patient-portal";

export default async function PatientPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requirePatientSession();

  return (
    <div className="app-canvas min-h-screen">
      <header className="app-topbar sticky top-0 z-10 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div>
            <Link
              href="/patient"
              className="font-[family-name:var(--font-display)] text-xl tracking-tight"
            >
              Kiné<span className="text-[var(--brand)]">opolos</span>
            </Link>
            <p className="text-xs text-[var(--muted)]">
              {session.firstName} · {session.organizationName}
            </p>
          </div>
          <form action={patientLogoutAction}>
            <button type="submit" className="text-sm font-semibold text-[var(--muted)]">
              Déconnexion
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
    </div>
  );
}
