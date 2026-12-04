import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EmptyState, PageHeader, Panel, PrimaryLink } from "@/components/ui";

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await requireSession();
  const { q } = await searchParams;
  const patients = await prisma.patient.findMany({
    where: {
      organizationId: session.organizationId, ...(q
        ? {
            OR: [
              { firstName: { contains: q } }, { lastName: { contains: q } }, { email: { contains: q } }, { phone: { contains: q } }, ], }
        : {}), }, orderBy: [{ lastName: "asc" }, { firstName: "asc" }], include: {
      _count: { select: { sessions: true, appointments: true } }, }, });

  return (
    <div>
      <PageHeader
        title="Patients"
        subtitle={`${patients.length} dossier(s)`}
        actions={<PrimaryLink href="/patients/nouveau">Nouveau patient</PrimaryLink>}
      />

      <form className="mb-5">
        <input
          name="q"
          defaultValue={q}
          placeholder="Rechercher un patient…"
          className="search-field"
        />
      </form>

      {patients.length === 0 ? (
        <EmptyState
          title="Aucun patient"
          description="Créez votre premier dossier pour démarrer le suivi clinique."
        />
      ) : (
        <>
          <div className="grid gap-3 sm:hidden">
            {patients.map((p) => {
              const initials =
                `${p.firstName?.[0] || ""}${p.lastName?.[0] || ""}`.toUpperCase();
              return (
                <Link key={p.id} href={`/patients/${p.id}`} className="list-card block">
                  <div className="flex items-center gap-3">
                    <span className="patient-row-avatar">{initials}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[var(--ink)]">
                        {p.lastName.toUpperCase()} {p.firstName}
                      </p>
                      <p className="truncate text-xs text-[var(--muted)]">
                        {p.phone || p.email || "—"}
                        {p.doctor ? ` · ${p.doctor}` : ""}
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--mist)] px-2 py-0.5 text-xs font-semibold text-[var(--ink)]">
                      {p._count.sessions} séance(s)
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <Panel className="hidden overflow-hidden !p-0 sm:block">
            <table className="data-table min-w-[640px]">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Contact</th>
                  <th>Médecin</th>
                  <th>Séances</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => {
                  const initials =
                    `${p.firstName?.[0] || ""}${p.lastName?.[0] || ""}`.toUpperCase();
                  const href = `/patients/${p.id}`;
                  return (
                    <tr key={p.id} className="relative cursor-pointer">
                      <td>
                        <Link
                          href={href}
                          className="absolute inset-0 z-[1]"
                          aria-label={`${p.lastName} ${p.firstName}`}
                        />
                        <div className="relative z-[2] flex pointer-events-none items-center gap-3">
                          <span className="patient-row-avatar">{initials}</span>
                          <span className="font-semibold">
                            {p.lastName.toUpperCase()} {p.firstName}
                          </span>
                        </div>
                      </td>
                      <td className="relative z-[2] pointer-events-none text-[var(--muted)]">
                        {p.phone || p.email || "—"}
                      </td>
                      <td className="relative z-[2] pointer-events-none text-[var(--muted)]">
                        {p.doctor || "—"}
                      </td>
                      <td className="relative z-[2] pointer-events-none">
                        {p._count.sessions}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>
        </>
      )}
    </div>
  );
}
