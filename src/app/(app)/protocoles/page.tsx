import { CARE_PROTOCOLS } from "@/lib/protocols";
import { Badge, PageHeader, Panel } from "@/components/ui";
import Link from "next/link";

export default function ProtocolesPage() {
  return (
    <div>
      <PageHeader
        title="Protocoles de soins"
        subtitle="Parcours cliniques prêts à l’emploi — branchables sur l’assistant IA de séance"
      />
      <div className="grid gap-5 lg:grid-cols-2">
        {CARE_PROTOCOLS.map((p) => (
          <Panel key={p.id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                  {p.specialty} · {p.duration}
                </p>
                <h2 className="mt-1 text-xl font-semibold">{p.title}</h2>
              </div>
              <div className="flex flex-wrap gap-1">
                {p.tags.map((t) => (
                  <Badge key={t} tone="brand">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="text-sm font-semibold">Bilan initial</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[var(--muted)]">
                {p.assessment.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4 space-y-3">
              {p.steps.map((s) => (
                <div key={s.week} className="rounded-xl bg-[var(--mist)] p-3 text-sm">
                  <p className="font-semibold">
                    {s.week} — {s.focus}
                  </p>
                  <p className="mt-1 text-[var(--muted)]">{s.exercises.join(" · ")}</p>
                  <p className="mt-1 text-xs text-amber-700">⚠ {s.caution}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-sm text-[var(--muted)]">
                Objectifs : {p.goals.join(" · ")}
              </p>
              <Link
                href={`/seances?protocol=${p.id}`}
                className="shrink-0 rounded-xl bg-[var(--brand)] px-3 py-2 text-sm font-semibold text-white"
              >
                Utiliser en séance
              </Link>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
