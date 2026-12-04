import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EmptyState, PageHeader, PrimaryLink } from "@/components/ui";

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await requireSession();
  const { q } = await searchParams;
  const patients = await prisma.patient.findMany({
    where: {
      organizationId: session.organizationId,
      ...(q
        ? {
            OR: [
              { firstName: { contains: q } },
              { lastName: { contains: q } },
              { email: { contains: q } },
              { phone: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    include: {
      _count: { select: { sessions: true, appointments: true } },
    },
  });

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
        <div className="grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {patients.map((p) => {
            const initials =
              `${p.firstName?.[0] || ""}${p.lastName?.[0] || ""}`.toUpperCase();
            return (
              <Link
                key={p.id}
                href={`/patients/${p.id}`}
                className="list-card flex h-full flex-col no-underline transition hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-3">
                  <span className="patient-row-avatar mt-0.5">{initials}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[var(--ink)]">
                      {p.lastName.toUpperCase()} {p.firstName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                      {p.phone || p.email || "—"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                      {p.doctor || "—"}
                    </p>
                  </div>
                </div>
                <p className="mt-auto pt-3 text-xs font-semibold text-[var(--brand-dark)]">
                  {p._count.sessions} séance(s)
                  {p._count.appointments ? ` · ${p._count.appointments} RDV` : ""}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
