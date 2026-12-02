import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  Badge,
  Button,
  Field,
  Input,
  PageHeader,
  Panel,
  Select,
  Textarea,
} from "@/components/ui";
import {
  replyPatientInboxAction,
  sendPatientMessageAction,
  sendRemindersAction,
} from "@/lib/actions/messages";
import { formatDateTime } from "@/lib/utils";

export default async function MessagesPage() {
  const session = await requireSession();
  const [messages, patients, inbox] = await Promise.all([
    prisma.message.findMany({
      where: { organizationId: session.organizationId },
      include: { patient: true },
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
    prisma.patient.findMany({
      where: { organizationId: session.organizationId },
      orderBy: { lastName: "asc" },
    }),
    prisma.patientMessage.findMany({
      where: { organizationId: session.organizationId },
      include: { patient: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  return (
    <div>
      <PageHeader
        title="SMS & WhatsApp"
        subtitle="Rappels RDV, messages patients et messagerie app patient"
        actions={
          <form action={sendRemindersAction}>
            <Button type="submit">Envoyer les rappels J-1</Button>
          </form>
        }
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-3 space-y-3">
          <h2 className="text-lg font-semibold">Journal d&apos;envois</h2>
          {messages.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">Aucun message pour l&apos;instant.</p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">
                    {m.channel} → {m.toAddress}
                    {m.patient
                      ? ` · ${m.patient.firstName} ${m.patient.lastName}`
                      : ""}
                  </p>
                  <Badge
                    tone={
                      m.status === "SENT" || m.status === "DELIVERED"
                        ? "success"
                        : m.status === "FAILED"
                          ? "danger"
                          : "warn"
                    }
                  >
                    {m.status}
                  </Badge>
                </div>
                <p className="mt-2 text-[var(--muted)]">{m.body}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {formatDateTime(m.createdAt)}
                  {m.providerId ? ` · ${m.providerId}` : ""}
                </p>
              </div>
            ))
          )}
        </Panel>

        <div className="space-y-6 lg:col-span-2">
          <Panel>
            <h2 className="mb-4 text-lg font-semibold">Envoyer un message</h2>
            <form action={sendPatientMessageAction} className="space-y-3">
              <Field label="Patient">
                <Select name="patientId" required defaultValue="">
                  <option value="" disabled>
                    Choisir…
                  </option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.lastName} {p.firstName}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Canal">
                <Select name="channel" defaultValue="WHATSAPP">
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="SMS">SMS</option>
                  <option value="EMAIL">Email</option>
                </Select>
              </Field>
              <Field label="Message">
                <Textarea
                  name="body"
                  rows={4}
                  required
                  defaultValue="Bonjour, petit rappel pour votre séance de kiné. À bientôt !"
                />
              </Field>
              <Button type="submit" className="w-full">
                Envoyer
              </Button>
            </form>
            <p className="mt-3 text-xs text-[var(--muted)]">
              Sans clés Twilio : envoi simulé et journalisé. Avec TWILIO_* dans .env :
              envoi réel.
            </p>
          </Panel>

          <Panel>
            <h2 className="mb-4 text-lg font-semibold">Inbox app patient</h2>
            <div className="mb-4 max-h-64 space-y-2 overflow-y-auto">
              {inbox.map((msg) => (
                <div key={msg.id} className="rounded-lg bg-[var(--mist)] px-3 py-2 text-sm">
                  <p className="font-medium">
                    {msg.direction === "INBOUND" ? "←" : "→"} {msg.patient.firstName}{" "}
                    {msg.patient.lastName}
                  </p>
                  <p className="text-[var(--muted)]">{msg.body}</p>
                </div>
              ))}
            </div>
            <form action={replyPatientInboxAction} className="space-y-2">
              <Select name="patientId" required defaultValue="">
                <option value="" disabled>
                  Répondre à…
                </option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.lastName} {p.firstName}
                  </option>
                ))}
              </Select>
              <Input name="body" placeholder="Votre réponse…" required />
              <Button type="submit" variant="secondary" className="w-full">
                Répondre dans l&apos;app
              </Button>
            </form>
          </Panel>
        </div>
      </div>
    </div>
  );
}
