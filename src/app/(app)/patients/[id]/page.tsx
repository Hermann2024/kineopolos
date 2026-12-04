import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, PageHeader, Panel, PanelTitle, PrimaryLink, SecondaryLink } from "@/components/ui";
import { formatDate, formatDateTime } from "@/lib/utils";
import { BodyChartView } from "@/components/body-chart";
import { deletePatientAction } from "@/lib/actions/patients";

function InfoTile({ label, value }: { label: string; value?: string | null }) {
  const text = value?.trim() ? value : "—";
  const empty = text === "—";
  return (
    <div className={`info-tile${empty ? " is-empty" : ""}`}>
      <p className="info-tile-label">{label}</p>
      <p className="info-tile-value">{text}</p>
    </div>
  );
}

function NoteBlock({
  label, value, tone = "soft",
}: {
  label: string;
  value?: string | null;
  tone?: "soft" | "warn" | "note";
}) {
  return (
    <div className={`note-block note-block-${tone}`}>
      <p className="note-block-label">{label}</p>
      <p className="note-block-value">{value?.trim() ? value : "—"}</p>
    </div>
  );
}

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;
  const patient = await prisma.patient.findFirst({
    where: { id, organizationId: session.organizationId }, include: {
      sessions: {
        orderBy: { date: "desc" }, include: { practitioner: true, bodyCharts: true }, }, appointments: { orderBy: { startAt: "desc" }, take: 5 }, invoices: { orderBy: { date: "desc" }, take: 5 }, prescriptions: { include: { exercise: true }, orderBy: { createdAt: "desc" } }, consents: { orderBy: { createdAt: "desc" } }, }, });
  if (!patient) notFound();

  const initials =
    `${patient.firstName?.[0] || ""}${patient.lastName?.[0] || ""}`.toUpperCase() || "?";
  const address = [patient.address, patient.postalCode, patient.city]
    .filter(Boolean)
    .join(", ");

  return (
    <div>
      <PageHeader
        title={`${patient.firstName} ${patient.lastName}`}
        subtitle={[patient.phone, patient.email, patient.doctor].filter(Boolean).join(" · ")}
        actions={
          <div className="flex flex-wrap gap-2">
            <SecondaryLink href={`/patients/${patient.id}/edit`}>
              Modifier la fiche
            </SecondaryLink>
            <PrimaryLink href={`/seances?patientId=${patient.id}`}>
              Nouvelle séance
            </PrimaryLink>
            <form action={deletePatientAction.bind(null, patient.id)}>
              <button
                type="submit"
                className="inline-flex items-center rounded-xl border border-rose-200 bg-rose-50/60 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
              >
                Supprimer
              </button>
            </form>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-1 overflow-hidden !p-0">
          <div className="patient-id-hero">
            <div className="avatar-ring flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-lg font-bold text-[var(--brand-dark)]">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="font-[family-name:var(--font-display)] text-xl leading-tight tracking-tight text-[var(--ink)]">
                  {patient.firstName} {patient.lastName}
                </p>
                <Link
                  href={`/patients/${patient.id}/edit`}
                  className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-[var(--brand)] hover:bg-white/70"
                >
                  Éditer
                </Link>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {patient.gender ? <Badge tone="neutral">{patient.gender}</Badge> : null}
                <Badge tone={patient.portalEnabled ? "success" : "neutral"}>
                  {patient.portalEnabled
                    ? `Portail · PIN ${patient.portalPin || "—"}`
                    : "Portail off"}
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            <section>
              <p className="section-title mb-2.5">Identité</p>
              <div className="info-tile-grid">
                <InfoTile
                  label="Naissance"
                  value={patient.birthDate ? formatDate(patient.birthDate) : null}
                />
                <InfoTile label="Genre" value={patient.gender} />
                <InfoTile label="Profession" value={patient.profession} />
                <InfoTile label="Adresse" value={address} />
              </div>
            </section>

            <hr className="soft-divider" />

            <section>
              <p className="section-title mb-2.5">Contact &amp; administratif</p>
              <div className="info-tile-grid">
                <InfoTile label="Téléphone" value={patient.phone} />
                <InfoTile label="Email" value={patient.email} />
                <InfoTile label="Médecin" value={patient.doctor} />
                <InfoTile label="Mutuelle" value={patient.insurance} />
                <InfoTile label="NIR" value={patient.nir} />
              </div>
            </section>

            <hr className="soft-divider" />

            <section>
              <p className="section-title mb-2.5">Clinique</p>
              <div className="space-y-2.5">
                <NoteBlock label="Allergies" value={patient.allergies} tone="warn" />
                <NoteBlock label="Antécédents" value={patient.history} tone="soft" />
                <NoteBlock label="Notes" value={patient.notes} tone="note" />
              </div>
            </section>
          </div>
        </Panel>

        <div className="space-y-6 lg:col-span-2">
          <Panel>
            <PanelTitle meta={<Badge tone="brand">{patient.sessions.length}</Badge>}>
              Historique des séances
            </PanelTitle>
            <div className="space-y-3">
              {patient.sessions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--surface-2)] px-4 py-8 text-center text-sm text-[var(--muted)]">
                  Aucune séance enregistrée.
                </p>
              ) : (
                patient.sessions.map((s) => (
                  <div key={s.id} className="list-card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-[var(--ink)]">
                        {formatDateTime(s.date)} · {s.motif || "Séance"}
                      </p>
                      {s.painScore != null ? <Badge tone="warn">EVA {s.painScore}</Badge> : null}
                    </div>
                    <div className="mt-3 grid gap-3 text-sm md:grid-cols-[1fr_auto]">
                      <div className="space-y-2 text-[var(--muted)]">
                        {s.assessment ? (
                          <p>
                            <strong className="text-[var(--ink)]">Bilan :</strong> {s.assessment}
                          </p>
                        ) : null}
                        {s.treatment ? (
                          <p>
                            <strong className="text-[var(--ink)]">Traitement :</strong>{" "}
                            {s.treatment}
                          </p>
                        ) : null}
                        {s.evolution ? (
                          <p>
                            <strong className="text-[var(--ink)]">Évolution :</strong> {s.evolution}
                          </p>
                        ) : null}
                      </div>
                      {s.bodyCharts[0] ? (
                        <BodyChartView markersJson={s.bodyCharts[0].markers} />
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Panel>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel>
              <PanelTitle>Exercices prescrits</PanelTitle>
              <div className="space-y-2 text-sm">
                {patient.prescriptions.length === 0 ? (
                  <p className="text-[var(--muted)]">Aucun programme.</p>
                ) : (
                  patient.prescriptions.map((p) => (
                    <div key={p.id} className="list-card">
                      <p className="font-medium text-[var(--ink)]">{p.exercise.title}</p>
                      <p className="text-[var(--muted)]">
                        {p.sets}×{p.reps} · {p.frequency}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Panel>
            <Panel>
              <PanelTitle>Factures</PanelTitle>
              <div className="space-y-2 text-sm">
                {patient.invoices.length === 0 ? (
                  <p className="text-[var(--muted)]">Aucune facture.</p>
                ) : (
                  patient.invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="list-card flex items-center justify-between"
                    >
                      <span className="font-medium">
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
                  ))
                )}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
