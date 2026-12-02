import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EmptyState, PageHeader, Panel } from "@/components/ui";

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
        actions={
          <Link
            href="/patients/nouveau"
            className="rounded-xl bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Nouveau patient
          </Link>
        }
      />

      <form className="mb-5">
        <input
          name="q"
          defaultValue={q}
          placeholder="Rechercher un patient…"
          className="w-full max-w-md rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm outline-none focus:border-[var(--brand)]"
        />
      </form>

      {patients.length === 0 ? (
        <EmptyState
          title="Aucun patient"
          description="Créez votre premier dossier pour démarrer le suivi clinique."
        />
      ) : (
        <Panel className="overflow-x-auto p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[var(--line)] bg-[var(--mist)]/70 text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Patient</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Médecin</th>
                <th className="px-4 py-3 font-medium">Séances</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id} className="border-b border-[var(--line)] last:border-0">
                  <td className="px-4 py-3 font-semibold">
                    {p.lastName.toUpperCase()} {p.firstName}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {p.phone || p.email || "—"}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">{p.doctor || "—"}</td>
                  <td className="px-4 py-3">{p._count.sessions}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/patients/${p.id}`} className="font-semibold text-[var(--brand)]">
                      Ouvrir
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </div>
  );
}
