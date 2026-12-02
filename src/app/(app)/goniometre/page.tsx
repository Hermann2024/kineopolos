import { PageHeader, Panel } from "@/components/ui";
import { Goniometer } from "@/components/goniometer";
import { requireSession } from "@/lib/auth";

export default async function GoniometrePage() {
  await requireSession();
  return (
    <div>
      <PageHeader
        title="Goniomètre digital"
        subtitle="Inclinomètre smartphone · DeviceOrientation · mesures ROM en salle"
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <Goniometer />
        </Panel>
        <Panel>
          <h2 className="text-lg font-semibold">Bonnes pratiques</h2>
          <ul className="mt-4 space-y-2 text-sm text-[var(--muted)]">
            <li>• Stabilisez le téléphone sur le segment proximal, zérotez.</li>
            <li>• Mesurez flexion / extension / ABD / rotations bilatérales.</li>
            <li>• Comparez côté lésé vs controlatéral.</li>
            <li>• Notez dans le score LEFS / QuickDASH associé.</li>
          </ul>
          <p className="mt-6 text-xs text-[var(--muted)]">
            Sur iPhone : Safari → autoriser le mouvement / orientation. Sur
            ordinateur le capteur est souvent absent — utilisez le mobile cabinet.
          </p>
        </Panel>
      </div>
    </div>
  );
}
