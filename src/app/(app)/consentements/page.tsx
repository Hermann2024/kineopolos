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
  createConsentAction,
  signConsentAction,
} from "@/lib/actions/consents";
import { formatDate } from "@/lib/utils";

export default async function ConsentementsPage() {
  const session = await requireSession();
  const [consents, patients] = await Promise.all([
    prisma.consent.findMany({
      where: { organizationId: session.organizationId },
      include: { patient: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.patient.findMany({
      where: { organizationId: session.organizationId },
      orderBy: { lastName: "asc" },
    }),
  ]);

  return (
    <div>
      <PageHeader
        title="Consentements"
        subtitle="RGPD, consentement éclairé et traçabilité des signatures"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-3 space-y-3">
          {consents.map((c) => (
            <div key={c.id} className="rounded-xl border border-[var(--line)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {c.patient.firstName} {c.patient.lastName} · {c.type}
                  </p>
                  <p className="text-sm text-[var(--muted)]">
                    Créé le {formatDate(c.createdAt)}
                    {c.signedAt ? ` · Signé le ${formatDate(c.signedAt)}` : ""}
                  </p>
                </div>
                <Badge tone={c.status === "SIGNED" ? "success" : "warn"}>{c.status}</Badge>
              </div>
              <p className="mt-3 text-sm text-[var(--muted)]">{c.content}</p>
              {c.status === "PENDING" ? (
                <form
                  action={async (fd) => {
                    "use server";
                    await signConsentAction(c.id, String(fd.get("signatureName") || ""));
                  }}
                  className="mt-3 flex gap-2"
                >
                  <Input
                    name="signatureName"
                    placeholder="Nom du signataire"
                    defaultValue={`${c.patient.firstName} ${c.patient.lastName}`}
                    required
                  />
                  <Button type="submit">Faire signer</Button>
                </form>
              ) : (
                <p className="mt-2 text-xs text-[var(--muted)]">
                  Signature : {c.signatureName}
                </p>
              )}
            </div>
          ))}
        </Panel>

        <Panel className="lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold">Nouveau consentement</h2>
          <form action={createConsentAction} className="space-y-3">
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
            <Field label="Type">
              <Select name="type" defaultValue="Consentement éclairé">
                <option>Consentement éclairé</option>
                <option>RGPD / Confidentialité</option>
                <option>Autorisation mineur</option>
              </Select>
            </Field>
            <Field label="Texte">
              <Textarea
                name="content"
                rows={5}
                defaultValue="Je consens au traitement proposé et au traitement de mes données de santé dans le cadre de ma prise en charge kinésithérapique."
              />
            </Field>
            <Button type="submit" className="w-full">
              Créer
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
