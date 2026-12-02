import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, PageHeader, Panel } from "@/components/ui";
import { formatDate, formatDateTime } from "@/lib/utils";
import { BodyChartView } from "@/components/body-chart";
import { deletePatientAction } from "@/lib/actions/patients";

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;
  const patient = await prisma.patient.findFirst({
    where: { id, organizationId: session.organizationId },
    include: {
      sessions: {
        orderBy: { date: "desc" },
        include: { practitioner: true, bodyCharts: true },
      },
      appointments: { orderBy: { startAt: "desc" }, take: 5 },
      invoices: { orderBy: { date: "desc" }, take: 5 },
      prescriptions: { include: { exercise: true }, orderBy: { createdAt: "desc" } },
      consents: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!patient) notFound();

  return (
    <div>
      <PageHeader
        title={`${patient.firstName} ${patient.lastName}`}
        subtitle={[patient.phone, patient.email, patient.doctor].filter(Boolean).join(" · ")}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/patients/${patient.id}/edit`}
              className="rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold"
            >
              Modifier la fiche
            </Link>
            <Link
              href={`/seances?patientId=${patient.id}`}
              className="rounded-xl bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Nouvelle séance
            </Link>
            <form action={deletePatientAction.bind(null, patient.id)}>
              <button
                type="submit"
                className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700"
              >
                Supprimer
              </button>
            </form>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-1 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Identité</h2>
            <Link
              href={`/patients/${patient.id}/edit`}
              className="text-xs font-semibold text-[var(--brand)] hover:underline"
            >
              Éditer
            </Link>
          </div>
          <p>
            <span className="text-[var(--muted)]">Naissance :</span>{" "}
            {patient.birthDate ? formatDate(patient.birthDate) : "—"}
          </p>
          <p>
            <span className="text-[var(--muted)]">Genre :</span> {patient.gender || "—"}
          </p>
          <p>
            <span className="text-[var(--muted)]">Adresse :</span>{" "}
            {[patient.address, patient.postalCode, patient.city].filter(Boolean).join(", ") || "—"}
          </p>
          <p>
            <span className="text-[var(--muted)]">Profession :</span> {patient.profession || "—"}
          </p>
          <p>
            <span className="text-[var(--muted)]">Mutuelle :</span> {patient.insurance || "—"}
          </p>
          <p>
            <span className="text-[var(--muted)]">NIR :</span> {patient.nir || "—"}
          </p>
          <p>
            <span className="text-[var(--muted)]">Allergies :</span> {patient.allergies || "—"}
          </p>
          <p>
            <span className="text-[var(--muted)]">Portail :</span>{" "}
            {patient.portalEnabled ? `Actif · PIN ${patient.portalPin || "—"}` : "Désactivé"}
          </p>
          <div>
            <p className="text-[var(--muted)]">Antécédents</p>
            <p className="mt-1 whitespace-pre-wrap">{patient.history || "—"}</p>
          </div>
          {patient.notes ? (
            <div>
              <p className="text-[var(--muted)]">Notes</p>
              <p className="mt-1 whitespace-pre-wrap">{patient.notes}</p>
            </div>
          ) : null}
        </Panel>

        <div className="space-y-6 lg:col-span-2">
          <Panel>
            <h2 className="mb-4 text-lg font-semibold">Historique des séances</h2>
            <div className="space-y-4">
              {patient.sessions.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">Aucune séance enregistrée.</p>
              ) : (
                patient.sessions.map((s) => (
                  <div key={s.id} className="rounded-xl border border-[var(--line)] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">
                        {formatDateTime(s.date)} · {s.motif || "Séance"}
                      </p>
                      {s.painScore != null ? <Badge tone="warn">EVA {s.painScore}</Badge> : null}
                    </div>
                    <div className="mt-3 grid gap-3 text-sm md:grid-cols-[1fr_auto]">
                      <div className="space-y-2 text-[var(--muted)]">
                        {s.assessment ? <p><strong className="text-[var(--ink)]">Bilan :</strong> {s.assessment}</p> : null}
                        {s.treatment ? <p><strong className="text-[var(--ink)]">Traitement :</strong> {s.treatment}</p> : null}
                        {s.evolution ? <p><strong className="text-[var(--ink)]">Évolution :</strong> {s.evolution}</p> : null}
                      </div>
                      {s.bodyCharts[0] ? <BodyChartView markersJson={s.bodyCharts[0].markers} /> : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Panel>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel>
              <h2 className="mb-3 text-lg font-semibold">Exercices prescrits</h2>
              <div className="space-y-2 text-sm">
                {patient.prescriptions.length === 0 ? (
                  <p className="text-[var(--muted)]">Aucun programme.</p>
                ) : (
                  patient.prescriptions.map((p) => (
                    <div key={p.id} className="rounded-lg bg-[var(--mist)] px-3 py-2">
                      <p className="font-medium">{p.exercise.title}</p>
                      <p className="text-[var(--muted)]">
                        {p.sets}×{p.reps} · {p.frequency}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Panel>
            <Panel>
              <h2 className="mb-3 text-lg font-semibold">Factures</h2>
              <div className="space-y-2 text-sm">
                {patient.invoices.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between">
                    <span>
                      {inv.number} · {inv.amount.toFixed(2)}€
                    </span>
                    <Badge
                      tone={
                        inv.status === "PAID"
                          ? "success"
                          : inv.status === "SENT"
                            ? "warn"
                            : "neutral"
                      }
                    >
                      {inv.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
