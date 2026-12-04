import Link from "next/link";
import { endOfDay, startOfDay, startOfMonth } from "date-fns";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, PageHeader, Panel } from "@/components/ui";
import { formatCurrency, formatTime } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await requireSession();
  const orgId = session.organizationId;
  const now = new Date();
  const dayStart = startOfDay(now);
  const dayEnd = endOfDay(now);
  const monthStart = startOfMonth(now);

  const [
    patientsCount,
    todayAppointments,
    monthRevenue,
    unpaid,
    recentPatients,
    org,
  ] = await Promise.all([
    prisma.patient.count({ where: { organizationId: orgId } }),
    prisma.appointment.findMany({
      where: {
        organizationId: orgId,
        startAt: { gte: dayStart, lte: dayEnd },
        status: { not: "CANCELLED" },
      },
      include: { patient: true, practitioner: true },
      orderBy: { startAt: "asc" },
    }),
    prisma.invoice.aggregate({
      where: {
        organizationId: orgId,
        status: "PAID",
        paidAt: { gte: monthStart },
      },
      _sum: { amount: true },
    }),
    prisma.invoice.aggregate({
      where: { organizationId: orgId, status: { in: ["SENT", "DRAFT"] } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.patient.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.organization.findUniqueOrThrow({ where: { id: orgId } }),
  ]);

  const stats = [
    { label: "Patients", value: String(patientsCount) },
    { label: "RDV aujourd'hui", value: String(todayAppointments.length) },
    {
      label: "CA du mois",
      value: formatCurrency(monthRevenue._sum.amount || 0),
    },
    {
      label: "À encaisser",
      value: formatCurrency(unpaid._sum.amount || 0),
    },
  ];

  return (
    <div>
      <PageHeader
        title={`Bonjour ${session.firstName}`}
        subtitle={`${org.name} · plan ${org.plan} · RDV public /rdv/${org.slug}`}
        actions={
          <div className="flex gap-2">
            <Link
              href="/patients/nouveau"
              className="inline-flex items-center rounded-xl bg-[linear-gradient(135deg,var(--brand)_0%,var(--brand-mid)_100%)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_22px_-14px_rgba(12,107,111,0.85)] transition hover:-translate-y-0.5"
            >
              Nouveau patient
            </Link>
            <Link
              href="/agenda"
              className="inline-flex items-center rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--brand)]/35 hover:bg-[var(--mist)]"
            >
              Agenda
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="stat-tile">
            <p className="section-title">{s.label}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-tight">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Agenda du jour</h2>
            <Badge tone="brand">{todayAppointments.length} RDV</Badge>
          </div>
          <div className="space-y-3">
            {todayAppointments.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Aucun rendez-vous aujourd&apos;hui.</p>
            ) : (
              todayAppointments.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--mist)]/50 px-3 py-3"
                >
                  <div>
                    <p className="font-semibold">
                      {formatTime(a.startAt)} · {a.title}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      {a.type}
                      {a.practitioner
                        ? ` · ${a.practitioner.firstName} ${a.practitioner.lastName}`
                        : ""}
                    </p>
                  </div>
                  <Badge
                    tone={
                      a.status === "COMPLETED"
                        ? "success"
                        : a.status === "CANCELLED"
                          ? "danger"
                          : "brand"
                    }
                  >
                    {a.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Panel>

        <Panel className="lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold">Patients récents</h2>
          <div className="space-y-3">
            {recentPatients.map((p) => (
              <Link
                key={p.id}
                href={`/patients/${p.id}`}
                className="flex items-center justify-between rounded-xl px-2 py-2 hover:bg-[var(--mist)]"
              >
                <div>
                  <p className="font-medium">
                    {p.firstName} {p.lastName}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{p.phone || p.email || "—"}</p>
                </div>
                <span className="text-xs text-[var(--brand)]">Ouvrir</span>
              </Link>
            ))}
          </div>
          <div className="mt-5 rounded-xl bg-[var(--sand)] p-4 text-sm">
            <p className="font-semibold">Lien de réservation</p>
            <Link href={`/rdv/${org.slug}`} className="mt-1 block text-[var(--brand)]">
              /rdv/{org.slug}
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
