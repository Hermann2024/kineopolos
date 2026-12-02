import { addHours, startOfDay, endOfDay } from "date-fns";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel, Badge, Button, Field, Input, Select } from "@/components/ui";
import {
  addWaitlistAction,
  updateWaitlistStatusAction,
} from "@/lib/actions/clinical";

export default async function FileAttentePage() {
  const session = await requireSession();
  const orgId = session.organizationId;

  const [patients, entries, cancellations, gaps] = await Promise.all([
    prisma.patient.findMany({
      where: { organizationId: orgId },
      orderBy: { lastName: "asc" },
    }),
    prisma.waitlistEntry.findMany({
      where: { organizationId: orgId, status: { in: ["WAITING", "OFFERED"] } },
      include: { patient: true },
      orderBy: [{ priority: "desc" }, { createdAt: "asc" }],
    }),
    prisma.appointment.findMany({
      where: {
        organizationId: orgId,
        status: "CANCELLED",
        startAt: { gte: startOfDay(new Date()), lte: endOfDay(addHours(new Date(), 72)) },
      },
      include: { patient: true, practitioner: true },
      orderBy: { startAt: "asc" },
      take: 8,
    }),
    prisma.appointment.findMany({
      where: {
        organizationId: orgId,
        startAt: { gte: new Date(), lte: addHours(new Date(), 48) },
        status: { in: ["SCHEDULED", "CONFIRMED"] },
      },
      orderBy: { startAt: "asc" },
    }),
  ]);

  // Créneaux libres heuristiques : trous > 45 min entre RDV
  const freeSlots: { start: Date; end: Date }[] = [];
  for (let i = 0; i < gaps.length - 1; i++) {
    const a = gaps[i];
    const b = gaps[i + 1];
    const diff = (b.startAt.getTime() - a.endAt.getTime()) / 60000;
    if (diff >= 45) {
      freeSlots.push({ start: a.endAt, end: b.startAt });
    }
  }

  return (
    <div>
      <PageHeader
        title="File d’attente intelligente"
        subtitle="Comblez les annulations en un clic — matching priorité × disponibilité"
      />

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Panel>
          <p className="text-sm text-[var(--muted)]">En file</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">
            {entries.length}
          </p>
        </Panel>
        <Panel>
          <p className="text-sm text-[var(--muted)]">Annulations 72 h</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">
            {cancellations.length}
          </p>
        </Panel>
        <Panel>
          <p className="text-sm text-[var(--muted)]">Trous détectés 48 h</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">
            {freeSlots.length}
          </p>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-4 text-lg font-semibold">Ajouter un patient</h2>
          <form action={addWaitlistAction} className="space-y-3">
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
            <Field label="Motif">
              <Input name="motif" placeholder="Suivi LCA, bilatéral…" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Jours préférés">
                <Input name="preferredDays" placeholder="Mar, Jeu" />
              </Field>
              <Field label="Créneaux">
                <Input name="preferredSlots" placeholder="Matin" />
              </Field>
            </div>
            <Field label="Priorité (1–10)">
              <Input name="priority" type="number" min={1} max={10} defaultValue={5} />
            </Field>
            <Button type="submit">Mettre en file</Button>
          </form>
        </Panel>

        <Panel>
          <h2 className="mb-4 text-lg font-semibold">Matching suggéré</h2>
          {entries.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">File vide.</p>
          ) : (
            <div className="space-y-3">
              {entries.map((e, i) => {
                const slot = freeSlots[i] || (cancellations[i]
                  ? { start: cancellations[i].startAt, end: cancellations[i].endAt }
                  : null);
                return (
                  <div
                    key={e.id}
                    className="rounded-xl border border-[var(--line)] bg-white/80 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold">
                          {e.patient.firstName} {e.patient.lastName}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          {e.motif || "Sans motif"} · prio {e.priority}
                          {e.preferredDays ? ` · ${e.preferredDays}` : ""}
                        </p>
                      </div>
                      <Badge tone={e.status === "OFFERED" ? "brand" : "warn"}>
                        {e.status}
                      </Badge>
                    </div>
                    {slot ? (
                      <p className="mt-2 text-sm text-[var(--brand-dark)]">
                        Créneau proposé :{" "}
                        {slot.start.toLocaleString("fr-FR", {
                          weekday: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        En veille — notification dès qu’un trou s’ouvre.
                      </p>
                    )}
                    <div className="mt-3 flex gap-2">
                      <form action={updateWaitlistStatusAction}>
                        <input type="hidden" name="id" value={e.id} />
                        <input type="hidden" name="status" value="OFFERED" />
                        <Button type="submit" variant="secondary">
                          Proposer
                        </Button>
                      </form>
                      <form action={updateWaitlistStatusAction}>
                        <input type="hidden" name="id" value={e.id} />
                        <input type="hidden" name="status" value="BOOKED" />
                        <Button type="submit">Booké</Button>
                      </form>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
