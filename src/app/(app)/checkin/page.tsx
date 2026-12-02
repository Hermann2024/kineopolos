import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel, Badge, Button } from "@/components/ui";
import { callCheckInAction, completeCheckInAction } from "@/lib/actions/clinical";
import { startOfDay } from "date-fns";
import { BookingQr } from "@/components/booking-qr";

export default async function CheckinPage() {
  const session = await requireSession();
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: session.organizationId },
  });

  const checkIns = await prisma.checkIn.findMany({
    where: {
      organizationId: session.organizationId,
      checkedInAt: { gte: startOfDay(new Date()) },
    },
    include: { patient: true },
    orderBy: { checkedInAt: "asc" },
  });

  const waiting = checkIns.filter((c) => c.status === "WAITING" || c.status === "CALLED");

  return (
    <div>
      <PageHeader
        title="Salle d’attente digitale"
        subtitle="Check-in patient autonome · file temps réel · appel en salle"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">File du jour</h2>
            <Badge tone="brand">{waiting.length} en attente</Badge>
          </div>
          <div className="space-y-3">
            {checkIns.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                Aucun check-in. Affichez le QR salle d’attente.
              </p>
            ) : (
              checkIns.map((c, idx) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-white/80 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold">
                      #{idx + 1} · {c.patient.firstName} {c.patient.lastName}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Arrivé{" "}
                      {c.checkedInAt.toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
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
          <h2 className="mb-3 text-lg font-semibold">QR check-in</h2>
          <p className="mb-4 text-sm text-[var(--muted)]">
            Page publique :{" "}
            <Link className="text-[var(--brand)] underline" href={`/salle/${org.slug}`}>
              /salle/{org.slug}
            </Link>
          </p>
          <BookingQr slug={org.slug} pathPrefix="/salle" />
        </Panel>
      </div>
    </div>
  );
}
