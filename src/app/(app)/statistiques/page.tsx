import { startOfMonth, subMonths } from "date-fns";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel } from "@/components/ui";
import { formatCurrency } from "@/lib/utils";

export default async function StatistiquesPage() {
  const session = await requireSession();
  const orgId = session.organizationId;
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const start = startOfMonth(subMonths(now, 5 - i));
    const end = startOfMonth(subMonths(now, 4 - i));
    return { start, end, label: start.toLocaleDateString("fr-FR", { month: "short" }) };
  });

  const monthly = await Promise.all(
    months.map(async (m) => {
      const [revenue, appointments, newPatients] = await Promise.all([
        prisma.invoice.aggregate({
          where: {
            organizationId: orgId,
            status: "PAID",
            paidAt: { gte: m.start, lt: m.end },
          },
          _sum: { amount: true },
        }),
        prisma.appointment.count({
          where: {
            organizationId: orgId,
            startAt: { gte: m.start, lt: m.end },
            status: { not: "CANCELLED" },
          },
        }),
        prisma.patient.count({
          where: {
            organizationId: orgId,
            createdAt: { gte: m.start, lt: m.end },
          },
        }),
      ]);
      return {
        label: m.label,
        revenue: revenue._sum.amount || 0,
        appointments,
        newPatients,
      };
    }),
  );

  const maxRevenue = Math.max(...monthly.map((m) => m.revenue), 1);
  const totalPatients = await prisma.patient.count({ where: { organizationId: orgId } });
  const completed = await prisma.appointment.count({
    where: { organizationId: orgId, status: "COMPLETED" },
  });
  const noshow = await prisma.appointment.count({
    where: { organizationId: orgId, status: "NOSHOW" },
  });
  const motifs = await prisma.session.groupBy({
    by: ["motif"],
    where: { organizationId: orgId, motif: { not: null } },
    _count: true,
    orderBy: { _count: { motif: "desc" } },
    take: 5,
  });

  return (
    <div>
      <PageHeader
        title="Statistiques"
        subtitle="Pilotage du cabinet : activité, recettes et motifs"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Panel>
          <p className="text-sm text-[var(--muted)]">Patients actifs</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">{totalPatients}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-[var(--muted)]">Séances terminées</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">{completed}</p>
        </Panel>
        <Panel>
          <p className="text-sm text-[var(--muted)]">No-show</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">{noshow}</p>
        </Panel>
      </div>

      <Panel className="mt-6">
        <h2 className="mb-6 text-lg font-semibold">Recettes sur 6 mois</h2>
        <div className="flex h-48 items-end gap-3">
          {monthly.map((m) => (
            <div key={m.label} className="flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full rounded-t-xl bg-[var(--brand)]/80 transition hover:bg-[var(--brand)]"
                style={{ height: `${Math.max(8, (m.revenue / maxRevenue) * 100)}%` }}
                title={formatCurrency(m.revenue)}
              />
              <span className="text-xs uppercase text-[var(--muted)]">{m.label}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {monthly.slice(-3).map((m) => (
            <div key={m.label} className="rounded-xl bg-[var(--mist)] p-3 text-sm">
              <p className="font-semibold capitalize">{m.label}</p>
              <p>{formatCurrency(m.revenue)}</p>
              <p className="text-[var(--muted)]">
                {m.appointments} RDV · {m.newPatients} nouveaux
              </p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel className="mt-6">
        <h2 className="mb-4 text-lg font-semibold">Motifs les plus fréquents</h2>
        <div className="space-y-2">
          {motifs.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Pas encore assez de données.</p>
          ) : (
            motifs.map((m) => (
              <div
                key={m.motif}
                className="flex items-center justify-between rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
              >
                <span>{m.motif}</span>
                <span className="font-semibold">{m._count}</span>
              </div>
            ))
          )}
        </div>
      </Panel>
    </div>
  );
}
