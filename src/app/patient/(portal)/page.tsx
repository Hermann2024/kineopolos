import { requirePatientSession } from "@/lib/patient-auth";
import { prisma } from "@/lib/db";
import { Badge, Button, Field, Input, Panel, Textarea } from "@/components/ui";
import { logPainAction, patientSendMessageAction } from "@/lib/actions/patient-portal";
import { formatDate, formatDateTime, formatTime } from "@/lib/utils";

export default async function PatientHomePage() {
  const session = await requirePatientSession();
  const [appointments, prescriptions, painLogs, messages] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        patientId: session.id,
        startAt: { gte: new Date(Date.now() - 86400000) },
        status: { not: "CANCELLED" },
      },
      orderBy: { startAt: "asc" },
      take: 5,
    }),
    prisma.exercisePrescription.findMany({
      where: { patientId: session.id },
      include: { exercise: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.painLog.findMany({
      where: { patientId: session.id },
      orderBy: { loggedAt: "desc" },
      take: 8,
    }),
    prisma.patientMessage.findMany({
      where: { patientId: session.id },
      orderBy: { createdAt: "asc" },
      take: 40,
    }),
  ]);

  const latestPain = painLogs[0]?.score;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl">
          Bonjour {session.firstName}
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Votre espace de suivi avec {session.organizationName}
          {latestPain != null ? ` · dernière EVA ${latestPain}/10` : ""}
        </p>
      </div>

      <Panel>
        <h2 className="mb-3 text-lg font-semibold">Prochains rendez-vous</h2>
        <div className="space-y-2">
          {appointments.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Aucun RDV à venir.</p>
          ) : (
            appointments.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl bg-[var(--mist)] px-3 py-2 text-sm"
              >
                <span>
                  {formatDate(a.startAt)} · {formatTime(a.startAt)} — {a.type}
                </span>
                <Badge tone="brand">{a.status}</Badge>
              </div>
            ))
          )}
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-3 text-lg font-semibold">Mes exercices</h2>
        <div className="space-y-3">
          {prescriptions.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Aucun programme prescrit.</p>
          ) : (
            prescriptions.map((p) => (
              <div key={p.id} className="rounded-xl border border-[var(--line)] p-3">
                <p className="font-semibold">{p.exercise.title}</p>
                <p className="text-sm text-[var(--muted)]">
                  {p.sets}×{p.reps} · {p.frequency}
                </p>
                {p.exercise.instructions ? (
                  <p className="mt-2 text-sm">{p.exercise.instructions}</p>
                ) : null}
                {p.notes ? (
                  <p className="mt-1 text-xs text-[var(--brand-dark)]">Consignes : {p.notes}</p>
                ) : null}
              </div>
            ))
          )}
        </div>
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel>
          <h2 className="mb-3 text-lg font-semibold">Journal de douleur</h2>
          <form action={logPainAction} className="space-y-3">
            <Field label="EVA (0–10)">
              <Input name="score" type="number" min={0} max={10} required defaultValue={3} />
            </Field>
            <Field label="Zone">
              <Input name="location" placeholder="Lombaires, épaule…" />
            </Field>
            <Field label="Note">
              <Textarea name="note" rows={2} placeholder="Contexte, activités…" />
            </Field>
            <Button type="submit" className="w-full">
              Enregistrer
            </Button>
          </form>
          <div className="mt-4 space-y-2">
            {painLogs.map((log) => (
              <div key={log.id} className="flex justify-between text-sm">
                <span>
                  EVA {log.score}
                  {log.location ? ` · ${log.location}` : ""}
                </span>
                <span className="text-[var(--muted)]">{formatDateTime(log.loggedAt)}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <h2 className="mb-3 text-lg font-semibold">Messagerie sécurisée</h2>
          <div className="mb-3 max-h-56 space-y-2 overflow-y-auto">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl px-3 py-2 text-sm ${
                  m.direction === "INBOUND"
                    ? "ml-6 bg-[var(--brand-soft)]"
                    : "mr-6 bg-[var(--mist)]"
                }`}
              >
                <p>{m.body}</p>
                <p className="mt-1 text-[10px] text-[var(--muted)]">
                  {formatDateTime(m.createdAt)}
                </p>
              </div>
            ))}
          </div>
          <form action={patientSendMessageAction} className="space-y-2">
            <Textarea name="body" rows={3} required placeholder="Écrire à votre kiné…" />
            <Button type="submit" className="w-full">
              Envoyer
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
