import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel, PanelTitle } from "@/components/ui";
import { SmartSessionForm } from "@/components/smart-session-form";
import { formatDateTime } from "@/lib/utils";

export default async function SeancesPage({
  searchParams,
}: {
  searchParams: Promise<{ patientId?: string; protocol?: string }>;
}) {
  const session = await requireSession();
  const { patientId, protocol } = await searchParams;
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const defaultDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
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
          <PanelTitle>Nouvelle note de séance</PanelTitle>
          <SmartSessionForm
            defaultPatientId={patientId}
            defaultProtocolId={protocol}
            defaultDate={defaultDate}
            patients={patients.map((p) => ({
              id: p.id,
              label: `${p.lastName} ${p.firstName}`,
            }))}
          />
        </Panel>

        <Panel className="lg:col-span-2">
          <PanelTitle>Dernières séances</PanelTitle>
          <div className="space-y-3">
            {recent.map((s) => (
              <div key={s.id} className="list-card text-sm">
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
