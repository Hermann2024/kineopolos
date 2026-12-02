import { PageHeader, Panel } from "@/components/ui";
import { PostureCamera } from "@/components/posture-camera";
import { requireSession } from "@/lib/auth";

export default async function PosturePage() {
  await requireSession();
  return (
    <div>
      <PageHeader
        title="Analyse posturale"
        subtitle="Capture webcam locale · ligne de gravité · asymétries — zero cloud"
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PostureCamera />
        </Panel>
        <Panel>
          <h2 className="text-lg font-semibold">Protocole clinique</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-[var(--muted)]">
            <li>Patient pieds nus, regard horizontal, bras le long du corps.</li>
            <li>Capture face puis profil (répétez l’analyse).</li>
            <li>Croisez avec tests manuels (Adams, Trendelenburg, SI).</li>
            <li>Annotez dans la séance IA + body chart.</li>
          </ol>
          <div className="mt-6 rounded-xl bg-[var(--mist)] p-4 text-sm">
            <p className="font-semibold text-[var(--ink)]">Confidentialité</p>
            <p className="mt-1 text-[var(--muted)]">
              Traitement 100 % navigateur. Aucune image n’est envoyée à un serveur
              IA externe. Conforme à une approche HDS-ready.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
