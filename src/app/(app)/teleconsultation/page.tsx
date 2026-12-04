import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHeader, Panel, Badge, PanelTitle } from "@/components/ui";
import { TeleconsultClient } from "@/components/teleconsult-client";

export default async function TeleconsultationPage() {
  const session = await requireSession();
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: session.organizationId }, });
  const patients = await prisma.patient.findMany({
    where: { organizationId: session.organizationId }, orderBy: { lastName: "asc" }, take: 20, });

  const roomId = `kineopolos-${org.slug}-${session.id.slice(-4)}`;

  return (
    <div>
      <PageHeader
        title="Téléconsultation"
        subtitle="Suivi à distance, éducation thérapeutique et contrôle d’exercices en visio"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-3">
          <PanelTitle meta={<Badge tone="brand">WebRTC-ready</Badge>}>
            Salle {roomId}
          </PanelTitle>
          <TeleconsultClient
            roomId={roomId}
            practitionerName={`${session.firstName} ${session.lastName}`}
            patients={patients.map((p) => ({
              id: p.id,
              label: `${p.firstName} ${p.lastName}`,
              email: p.email,
            }))}
          />
        </Panel>

        <Panel className="lg:col-span-2 space-y-4 text-sm">
          <PanelTitle>Cas d’usage kiné</PanelTitle>
          <ul className="list-disc space-y-2 pl-5 text-[var(--muted)]">
            <li>Contrôle de la qualité d’exécution des exercices</li>
            <li>Réévaluation EVA / amplitude à distance</li>
            <li>Éducation gestuelle post-op</li>
            <li>Suivi respiratoire / coaching effort</li>
          </ul>
          <div className="list-card">
            <p className="font-semibold">Techno</p>
            <p className="mt-1 text-[var(--muted)]">
              Lien salle prêt à brancher Daily.co / LiveKit / Twilio Video. En démo :
              salle simulée + partage de lien patient.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
