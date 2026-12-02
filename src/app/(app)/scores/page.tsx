import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel, Badge } from "@/components/ui";
import { ScoreForm } from "@/components/score-form";
import { interpretScore } from "@/lib/clinical-scores";

export default async function ScoresPage() {
  const session = await requireSession();
  const [patients, scores] = await Promise.all([
    prisma.patient.findMany({
      where: { organizationId: session.organizationId },
      orderBy: { lastName: "asc" },
    }),
    prisma.clinicalScore.findMany({
      where: { organizationId: session.organizationId },
      include: { patient: true },
      orderBy: { recordedAt: "desc" },
      take: 40,
    }),
  ]);

  const byPatient = new Map<string, typeof scores>();
  for (const s of scores) {
    const list = byPatient.get(s.patientId) || [];
    list.push(s);
    byPatient.set(s.patientId, list);
  }

  return (
    <div>
      <PageHeader
        title="Scores cliniques PROMs"
        subtitle="ODI, NDI, QuickDASH, LEFS, EVA — trajectoires patient evidence-based"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-4 text-lg font-semibold">Nouveau questionnaire</h2>
          <ScoreForm
            patients={patients.map((p) => ({
              id: p.id,
              label: `${p.lastName} ${p.firstName}`,
            }))}
          />
        </Panel>

        <Panel>
          <h2 className="mb-4 text-lg font-semibold">Trajectoires récentes</h2>
          <div className="space-y-4">
            {scores.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Aucun score pour l’instant.</p>
            ) : (
              scores.slice(0, 12).map((s) => {
                const series = (byPatient.get(s.patientId) || [])
                  .filter((x) => x.instrument === s.instrument)
                  .slice(0, 6)
                  .reverse();
                const max = Math.max(...series.map((x) => x.percent ?? x.score), 1);
                return (
                  <div
                    key={s.id}
                    className="rounded-xl border border-[var(--line)] bg-white/70 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">
                          {s.patient.firstName} {s.patient.lastName}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          {s.instrument} ·{" "}
                          {s.recordedAt.toLocaleDateString("fr-FR")}
                        </p>
                      </div>
                      <Badge tone="brand">
                        {s.score}
                        {s.percent != null ? ` (${s.percent}%)` : ""}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {interpretScore(s.instrument, s.score, s.percent)}
                    </p>
                    <div className="mt-3 flex h-10 items-end gap-1">
                      {series.map((point) => (
                        <div
                          key={point.id}
                          className="flex-1 rounded-t bg-[var(--brand)]/70"
                          style={{
                            height: `${Math.max(
                              12,
                              ((point.percent ?? point.score) / max) * 100,
                            )}%`,
                          }}
                          title={String(point.score)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
