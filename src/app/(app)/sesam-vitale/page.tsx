import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NGAP_ACTS } from "@/lib/ngap";
import { evaluateCndaChecklist } from "@/lib/cnda";
import {
  Badge,
  Button,
  Field,
  Input,
  PageHeader,
  Panel,
  Select,
} from "@/components/ui";
import {
  addFseToLotAction,
  attachScorAction,
  connectCpsAction,
  createFseAction,
  disconnectCpsAction,
  markFsePaidAmoAction,
  readVitaleAction,
  sendScorAction,
  signFseAction,
  transmitLotAction,
  updateCndaIdentityAction,
} from "@/lib/actions/fse";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { CNDA_REGISTRATION_CHECKLIST, EDITOR } from "@/lib/editor";

export default async function SesamVitalePage() {
  const session = await requireSession();
  const orgId = session.organizationId;

  const [
    org,
    cps,
    fses,
    patients,
    readings,
    lots,
    noemie,
    scor,
    audits,
  ] = await Promise.all([
    prisma.organization.findUniqueOrThrow({ where: { id: orgId } }),
    prisma.cpsSession.findFirst({
      where: { organizationId: orgId, userId: session.id, active: true },
    }),
    prisma.fse.findMany({
      where: { organizationId: orgId },
      include: { patient: true, lot: true, scorDocuments: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.patient.findMany({
      where: { organizationId: orgId },
      orderBy: { lastName: "asc" },
    }),
    prisma.vitaleReading.findMany({
      where: { organizationId: orgId },
      include: { patient: true },
      orderBy: { readAt: "desc" },
      take: 10,
    }),
    prisma.transmissionLot.findMany({
      where: { organizationId: orgId },
      include: { fses: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.noemieReturn.findMany({
      where: { organizationId: orgId },
      include: { fse: true },
      orderBy: { receivedAt: "desc" },
      take: 15,
    }),
    prisma.scorDocument.findMany({
      where: { organizationId: orgId },
      include: { fse: true, patient: true },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
    prisma.cndaAuditLog.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  const checklist = evaluateCndaChecklist(org, {
    cpsSessions: await prisma.cpsSession.count({ where: { organizationId: orgId } }),
    vitaleReadings: await prisma.vitaleReading.count({ where: { organizationId: orgId } }),
    signedFses: await prisma.fse.count({
      where: { organizationId: orgId, signedAt: { not: null } },
    }),
    lots: await prisma.transmissionLot.count({ where: { organizationId: orgId } }),
    noemie: await prisma.noemieReturn.count({ where: { organizationId: orgId } }),
    scor: await prisma.scorDocument.count({ where: { organizationId: orgId } }),
    audits: await prisma.cndaAuditLog.count({ where: { organizationId: orgId } }),
  });
  const checklistOk = checklist.filter((c) => c.ok).length;

  return (
    <div>
      <PageHeader
        title="Sesam-Vitale · Conformité CNDA"
        subtitle={`v${org.softwareVersion} · ${org.cndaMaturity} · moteur ${org.facturationEngine} · réseau distant ${org.reseauDistant ? "oui" : "non"}`}
      />

      <Panel className="mb-6 border-amber-300/60 bg-[var(--sand)]">
        <p className="text-sm">
          Éditeur : <strong>{EDITOR.brand}</strong> ({EDITOR.siret}) —{" "}
          <a href={EDITOR.website} className="text-[var(--brand)] underline" target="_blank" rel="noreferrer">
            tech-consult-ing.fr
          </a>
          . Flux CNDA (CPS → Vitale/ADR → FSE → lot → NOEMIE → SCOR). Sans moteur DI
          agréé, CPS/Vitale/télétransmission restent en simulation.
        </p>
      </Panel>

      <Panel className="mb-6">
        <h2 className="mb-3 text-lg font-semibold">Démarches CNDA — TECH-CONSULTING</h2>
        <ol className="space-y-2 text-sm">
          {CNDA_REGISTRATION_CHECKLIST.map((item) => (
            <li key={item.step} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-dark)]">
                {item.step}
              </span>
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-[var(--muted)]">{item.detail}</p>
                {"url" in item && item.url ? (
                  <a href={item.url} className="text-[var(--brand)] underline" target="_blank" rel="noreferrer">
                    Ouvrir le portail CNDA
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Panel>
          <p className="text-sm text-[var(--muted)]">Checklist CNDA</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">
            {checklistOk}/{checklist.length}
          </p>
        </Panel>
        <Panel>
          <p className="text-sm text-[var(--muted)]">CPS</p>
          <p className="mt-1 text-lg font-semibold">
            {cps ? (
              <Badge tone="success">Connectée · {cps.serial}</Badge>
            ) : (
              <Badge tone="warn">Non connectée</Badge>
            )}
          </p>
        </Panel>
        <Panel>
          <p className="text-sm text-[var(--muted)]">FSE</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">
            {fses.length}
          </p>
        </Panel>
        <Panel>
          <p className="text-sm text-[var(--muted)]">Lots ouverts</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl">
            {lots.filter((l) => l.status === "OPEN").length}
          </p>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Colonne 1 : CPS + Vitale + Création */}
        <div className="space-y-6">
          <Panel>
            <h2 className="mb-3 text-lg font-semibold">1. Session CPS</h2>
            {cps ? (
              <div className="space-y-2 text-sm">
                <p>
                  <strong>{cps.holderName}</strong>
                </p>
                <p className="text-[var(--muted)]">
                  {cps.serial} · RPPS {cps.rpps} · {cps.specialty}
                </p>
                <form action={disconnectCpsAction}>
                  <Button type="submit" variant="secondary">
                    Déconnecter
                  </Button>
                </form>
              </div>
            ) : (
              <form action={connectCpsAction}>
                <Button type="submit" className="w-full">
                  Connecter CPS (simulation)
                </Button>
              </form>
            )}
          </Panel>

          <Panel>
            <h2 className="mb-3 text-lg font-semibold">2. Lecture Vitale / ADR</h2>
            <form action={readVitaleAction} className="space-y-3">
              <Field label="Patient">
                <Select name="patientId" required defaultValue="">
                  <option value="" disabled>
                    Choisir…
                  </option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.lastName} {p.firstName}
                      {p.nir ? ` · ${p.nir}` : ""}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Source">
                <Select name="source" defaultValue="CARTE">
                  <option value="CARTE">Carte Vitale</option>
                  <option value="APCV">Appli carte Vitale</option>
                  <option value="DEGRADE">Mode dégradé</option>
                </Select>
              </Field>
              <Button type="submit" className="w-full" disabled={!cps}>
                Lire les droits
              </Button>
            </form>
            <div className="mt-4 space-y-2">
              {readings.slice(0, 3).map((r) => (
                <div key={r.id} className="rounded-lg bg-[var(--mist)] px-3 py-2 text-xs">
                  {r.patient.lastName} · {r.source} · NIR {r.nir} ·{" "}
                  {r.droitsOuverts ? "droits OK" : "fermés"}
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <h2 className="mb-3 text-lg font-semibold">3. Créer une FSE</h2>
            <form action={createFseAction} className="space-y-3">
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
              <Field label="Acte NGAP">
                <Select name="code" defaultValue="AMK">
                  {NGAP_ACTS.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.code} — {a.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Quantité">
                  <Input name="quantity" type="number" min={1} defaultValue={1} />
                </Field>
                <Field label="Date soins">
                  <Input
                    name="careDate"
                    type="date"
                    defaultValue={new Date().toISOString().slice(0, 10)}
                  />
                </Field>
              </div>
              <Field label="Mode">
                <Select name="mode" defaultValue="NORMAL">
                  <option value="NORMAL">Normal</option>
                  <option value="APCV">ApCV</option>
                  <option value="DEGRADE">Dégradé</option>
                </Select>
              </Field>
              <Field label="N° ordonnance">
                <Input name="prescriptionRef" placeholder="ORD-…" />
              </Field>
              <Button type="submit" className="w-full" disabled={!cps}>
                Créer FSE
              </Button>
            </form>
          </Panel>
        </div>

        {/* Colonne 2 : FSE + Lots */}
        <div className="space-y-6">
          <Panel className="space-y-3">
            <h2 className="text-lg font-semibold">4. FSE — signature & lot</h2>
            {fses.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">Aucune FSE.</p>
            ) : (
              fses.map((f) => {
                const acts = JSON.parse(f.actsJson) as {
                  code: string;
                  quantity: number;
                }[];
                return (
                  <div key={f.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">
                          {f.number} · {f.patient.firstName} {f.patient.lastName}
                        </p>
                        <p className="text-[var(--muted)]">
                          {acts.map((a) => `${a.code}×${a.quantity}`).join(", ")} ·{" "}
                          {f.mode} · {formatCurrency(f.totalAmount)}
                        </p>
                        {f.lot ? (
                          <p className="text-xs text-[var(--muted)]">Lot {f.lot.number}</p>
                        ) : null}
                      </div>
                      <Badge
                        tone={
                          f.status === "ACCEPTED" || f.status === "PAID_AMO"
                            ? "success"
                            : f.status === "REJECTED"
                              ? "danger"
                              : "brand"
                        }
                      >
                        {f.status}
                      </Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {["DRAFT", "DROITS_OK", "REJECTED"].includes(f.status) && (
                        <form action={signFseAction.bind(null, f.id)}>
                          <Button type="submit" variant="secondary">
                            Signer CPS
                          </Button>
                        </form>
                      )}
                      {f.status === "READY" && (
                        <form action={addFseToLotAction.bind(null, f.id)}>
                          <Button type="submit">Ajouter au lot</Button>
                        </form>
                      )}
                      {f.status === "ACCEPTED" && (
                        <form action={markFsePaidAmoAction.bind(null, f.id)}>
                          <Button type="submit" variant="ghost">
                            Remboursé AMO
                          </Button>
                        </form>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </Panel>

          <Panel className="space-y-3">
            <h2 className="text-lg font-semibold">5. Lots & télétransmission</h2>
            {lots.map((lot) => (
              <div key={lot.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{lot.number}</p>
                    <p className="text-[var(--muted)]">
                      {lot.fseCount} FSE · {formatCurrency(lot.totalAmount)}
                    </p>
                  </div>
                  <Badge
                    tone={
                      lot.status === "ACKNOWLEDGED"
                        ? "success"
                        : lot.status === "REJECTED"
                          ? "danger"
                          : lot.status === "PARTIAL"
                            ? "warn"
                            : "brand"
                    }
                  >
                    {lot.status}
                  </Badge>
                </div>
                {(lot.status === "OPEN" || lot.status === "CLOSED") && lot.fseCount > 0 && (
                  <form action={transmitLotAction.bind(null, lot.id)} className="mt-2">
                    <Button type="submit">Télétransmettre le lot</Button>
                  </form>
                )}
              </div>
            ))}
          </Panel>
        </div>

        {/* Colonne 3 : NOEMIE, SCOR, Checklist, Identité */}
        <div className="space-y-6">
          <Panel>
            <h2 className="mb-3 text-lg font-semibold">6. Retours NOEMIE</h2>
            <div className="max-h-48 space-y-2 overflow-y-auto">
              {noemie.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">Aucun retour.</p>
              ) : (
                noemie.map((n) => (
                  <div key={n.id} className="rounded-lg bg-[var(--mist)] px-3 py-2 text-xs">
                    <strong>{n.code}</strong> {n.label}
                    {n.fse ? ` · ${n.fse.number}` : ""} — {n.detail}
                  </div>
                ))
              )}
            </div>
          </Panel>

          <Panel>
            <h2 className="mb-3 text-lg font-semibold">7. SCOR</h2>
            <form action={attachScorAction} className="mb-3 space-y-2">
              <Select name="fseId" required defaultValue="">
                <option value="" disabled>
                  FSE…
                </option>
                {fses.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.number}
                  </option>
                ))}
              </Select>
              <Select name="type" defaultValue="Ordonnance">
                <option>Ordonnance</option>
                <option>Compte-rendu</option>
                <option>Autre PJ</option>
              </Select>
              <Input name="fileName" defaultValue="ordonnance.pdf" />
              <Button type="submit" variant="secondary" className="w-full">
                Attacher PJ
              </Button>
            </form>
            <div className="space-y-2">
              {scor.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--line)] px-3 py-2 text-xs"
                >
                  <span>
                    {s.type} · {s.fileName}
                    {s.fse ? ` · ${s.fse.number}` : ""}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge tone={s.status === "ACCEPTED" ? "success" : "warn"}>
                      {s.status}
                    </Badge>
                    {s.status === "ATTACHED" && (
                      <form action={sendScorAction.bind(null, s.id)}>
                        <Button type="submit" variant="ghost">
                          Envoyer
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <h2 className="mb-3 text-lg font-semibold">Checklist CNDA</h2>
            <div className="space-y-2">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-sm"
                >
                  <span className={item.ok ? "text-emerald-600" : "text-amber-600"}>
                    {item.ok ? "✓" : "○"}
                  </span>
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-[var(--muted)]">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <h2 className="mb-3 text-lg font-semibold">Identité éditeur CNDA</h2>
            <form action={updateCndaIdentityAction} className="space-y-2 text-sm">
              <Field label="NIE">
                <Input name="nie" defaultValue={org.nie || ""} placeholder="À obtenir sur cnda.ameli.fr" />
              </Field>
              <Field label="NIL">
                <Input name="nil" defaultValue={org.nil || ""} placeholder="Id logiciel CNDA" />
              </Field>
              <Field label="N° agrément">
                <Input
                  name="cndaAgreementNo"
                  defaultValue={org.cndaAgreementNo || ""}
                  placeholder="Après tests CNDA"
                />
              </Field>
              <Field label="Version logicielle">
                <Input name="softwareVersion" defaultValue={org.softwareVersion} />
              </Field>
              <Field label="Moteur facturation">
                <Input
                  name="facturationEngine"
                  defaultValue={org.facturationEngine}
                  placeholder="ex. partenaire-di-agree"
                />
              </Field>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="reseauDistant" defaultChecked={org.reseauDistant} />
                Réseau distant (SaaS)
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="scorEnabled" defaultChecked={org.scorEnabled} />
                SCOR
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="apcvEnabled" defaultChecked={org.apcvEnabled} />
                ApCV
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="adrEnabled" defaultChecked={org.adrEnabled} />
                ADR
              </label>
              <Button type="submit" className="w-full">
                Enregistrer
              </Button>
            </form>
          </Panel>

          <Panel>
            <h2 className="mb-3 text-lg font-semibold">Journal d&apos;audit</h2>
            <div className="max-h-56 space-y-2 overflow-y-auto text-xs">
              {audits.map((a) => (
                <div key={a.id} className="border-b border-[var(--line)] pb-2">
                  <p className="font-medium">
                    {a.action} · {a.entityType}
                  </p>
                  <p className="text-[var(--muted)]">
                    {formatDateTime(a.createdAt)}
                    {a.detail ? ` — ${a.detail}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
