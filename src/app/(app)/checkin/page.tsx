import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel, Badge, Button, PanelTitle } from "@/components/ui";
import { callCheckInAction, completeCheckInAction } from "@/lib/actions/clinical";
import { startOfDay } from "date-fns";
import { BookingQr } from "@/components/booking-qr";

export default async function CheckinPage() {
  const session = await requireSession();
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: session.organizationId }, });

  const checkIns = await prisma.checkIn.findMany({
    where: {
      organizationId: session.organizationId, checkedInAt: { gte: startOfDay(new Date()) }, }, include: { patient: true }, orderBy: { checkedInAt: "asc" }, });

  const waiting = checkIns.filter((c) => c.status === "WAITING" || c.status === "CALLED");

  return (
    <div>
      <PageHeader
        title="Salle d’attente digitale"
        subtitle="Check-in patient autonome · file temps réel · appel en salle"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelTitle meta={<Badge tone="brand">{waiting.length} en attente</Badge>}>
            File du jour
          </PanelTitle>
          <div className="space-y-3">
            {checkIns.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                Aucun check-in. Affichez le QR salle d’attente.
              </p>
            ) : (
              checkIns.map((c, idx) => (
                <div
                  key={c.id}
                  className="list-card flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold">
                      #{idx + 1} · {c.patient.firstName} {c.patient.lastName}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Arrivé{" "}
                      {c.checkedInAt.toLocaleTimeString("fr-FR", {
                        hour: "2-digit", minute: "2-digit", })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        c.status === "WAITING"
                          ? "warn"
                          : c.status === "CALLED"
                            ? "brand"
                            : c.status === "DONE"
                              ? "success"
                              : "neutral"
                      }
                    >
                      {c.status}
                    </Badge>
                    {c.status === "WAITING" ? (
                      <form action={callCheckInAction}>
                        <input type="hidden" name="id" value={c.id} />
                        <Button type="submit" variant="secondary">
                          Appeler
                        </Button>
                      </form>
                    ) : null}
                    {c.status === "CALLED" || c.status === "WAITING" ? (
                      <form action={completeCheckInAction}>
                        <input type="hidden" name="id" value={c.id} />
                        <Button type="submit">En séance</Button>
                      </form>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </Panel>

        <Panel>
          <PanelTitle>QR check-in</PanelTitle>
          <div className="public-link-tile mb-4">
            <p className="public-link-tile-label">Page publique</p>
            <Link href={`/salle/${org.slug}`} className="public-link-tile-path">
              /salle/{org.slug}
            </Link>
            <p className="public-link-tile-hint">À ouvrir sur tablette en salle d’attente.</p>
          </div>
          <BookingQr slug={org.slug} pathPrefix="/salle" />
        </Panel>
      </div>
    </div>
  );
}
