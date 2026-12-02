import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel } from "@/components/ui";
import { SmartSessionForm } from "@/components/smart-session-form";
import { formatDateTime } from "@/lib/utils";

export default async function SeancesPage({
  searchParams,
}: {
  searchParams: Promise<{ patientId?: string; protocol?: string }>;
}) {
  const session = await requireSession();
  const { patientId } = await searchParams;
  const [patients, recent] = await Promise.all([
    prisma.patient.findMany({
      where: { organizationId: session.organizationId },
      orderBy: { lastName: "asc" },
    }),
    prisma.session.findMany({
      where: { organizationId: session.organizationId },
      include: { patient: true },
      orderBy: { date: "desc" },
      take: 8,
    }),
  ]);

  return (
    <div>
      <PageHeader
        title="Séances intelligentes"
        subtitle="Dictée vocale · assistant IA clinique · protocoles · body chart"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <h2 className="mb-4 text-lg font-semibold">Nouvelle note de séance</h2>
          <SmartSessionForm
            defaultPatientId={patientId}
            patients={patients.map((p) => ({
              id: p.id,
              label: `${p.lastName} ${p.firstName}`,
            }))}
          />
        </Panel>

        <Panel className="lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold">Dernières séances</h2>
          <div className="space-y-3">
            {recent.map((s) => (
              <div key={s.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                <p className="font-semibold">
                  {s.patient.firstName} {s.patient.lastName}
                </p>
                <p className="text-[var(--muted)]">
                  {formatDateTime(s.date)} · {s.motif || "Séance"}
                  {s.painScore != null ? ` · EVA ${s.painScore}` : ""}
                </p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
