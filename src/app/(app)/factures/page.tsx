import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  Badge, Button, Field, Input, PageHeader, Panel, Select, PanelTitle } from "@/components/ui";
import {
  createInvoiceAction, markInvoicePaidAction,
} from "@/lib/actions/invoices";
import { createInvoiceCheckoutAction } from "@/lib/actions/stripe-actions";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function FacturesPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string }>;
}) {
  const session = await requireSession();
  const { paid } = await searchParams;
  const [invoices, patients, org] = await Promise.all([
    prisma.invoice.findMany({
      where: { organizationId: session.organizationId }, include: { patient: true }, orderBy: { date: "desc" }, }), prisma.patient.findMany({
      where: { organizationId: session.organizationId }, orderBy: { lastName: "asc" }, }), prisma.organization.findUniqueOrThrow({
      where: { id: session.organizationId }, }), ]);

  const totalPaid = invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <div>
      <PageHeader
        title="Facturation"
        subtitle={`Notes d'honoraires · RPPS ${org.rpps || "—"} · Total encaissé ${formatCurrency(totalPaid)} · Stripe ${process.env.STRIPE_SECRET_KEY ? "actif" : "simulation"}`}
      />
      {paid ? (
        <Panel className="mb-4 border-emerald-200 bg-emerald-50 text-sm text-emerald-800">
          Paiement enregistré{paid === "sim" ? " (simulation Stripe)" : " via Stripe"}.
        </Panel>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="overflow-hidden !p-0 lg:col-span-3">
          <table className="data-table min-w-[640px]">
            <thead>
              <tr>
                <th>N°</th>
                <th>Patient</th>
                <th>Date</th>
                <th>Montant</th>
                <th>Statut</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="font-medium">{inv.number}</td>
                  <td>
                    {inv.patient.firstName} {inv.patient.lastName}
                  </td>
                  <td>{formatDate(inv.date)}</td>
                  <td>{formatCurrency(inv.amount)}</td>
                  <td>
                    <Badge
                      tone={
                        inv.status === "PAID"
                          ? "success"
                          : inv.status === "SENT"
                            ? "warn"
                            : "neutral"
                      }
                    >
                      {inv.status}
                    </Badge>
                  </td>
                  <td className="text-right">
                    {inv.status !== "PAID" ? (
                      <div className="flex flex-wrap justify-end gap-2">
                        <form action={createInvoiceCheckoutAction.bind(null, inv.id)}>
                          <Button type="submit">Payer Stripe</Button>
                        </form>
                        <form action={markInvoicePaidAction.bind(null, inv.id, "CB")}>
                          <Button type="submit" variant="secondary">
                            Marquer payée
                          </Button>
                        </form>
                      </div>
                    ) : (
                      <span className="text-xs text-[var(--muted)]">
                        {inv.paymentMethod}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel className="lg:col-span-2">
          <PanelTitle>Nouvelle facture</PanelTitle>
          <form action={createInvoiceAction} className="space-y-3">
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
            <Field label="Montant (€)">
              <Input
                name="amount"
                type="number"
                step="0.01"
                defaultValue={org.sessionPrice}
                required
              />
            </Field>
            <Field label="Description">
              <Input name="description" defaultValue="Séance de kinésithérapie" />
            </Field>
            <Field label="Statut">
              <Select name="status" defaultValue="SENT">
                <option value="DRAFT">Brouillon</option>
                <option value="SENT">Envoyée</option>
                <option value="PAID">Payée</option>
              </Select>
            </Field>
            <Field label="Mode de paiement">
              <Select name="paymentMethod" defaultValue="CB">
                <option value="CB">Carte</option>
                <option value="Espèces">Espèces</option>
                <option value="Virement">Virement</option>
                <option value="Chèque">Chèque</option>
              </Select>
            </Field>
            <Button type="submit" className="w-full">
              Créer la facture
            </Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
