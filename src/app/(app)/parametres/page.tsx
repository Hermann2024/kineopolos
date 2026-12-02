import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, Button, Field, Input, PageHeader, Panel } from "@/components/ui";
import { BookingQr } from "@/components/booking-qr";
import { updateCabinetAction } from "@/lib/actions/settings";
import { createSubscriptionCheckoutAction } from "@/lib/actions/stripe-actions";
import type { Plan } from "@prisma/client";

const plans: { id: Plan; name: string; price: string; desc: string }[] = [
  { id: "ESSAI", name: "Essai", price: "0€", desc: "14 jours, toutes fonctions" },
  { id: "SOLO", name: "Solo", price: "39€/mois", desc: "1 praticien" },
  { id: "CABINET", name: "Cabinet", price: "79€/mois", desc: "Jusqu'à 5 praticiens" },
  { id: "CENTRE", name: "Centre", price: "149€/mois", desc: "Illimité + support prioritaire" },
];

export default async function ParametresPage() {
  const session = await requireSession();
  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: session.organizationId },
  });

  return (
    <div>
      <PageHeader
        title="Paramètres cabinet"
        subtitle="Identité légale, tarifs, réservation publique et abonnement"
        actions={
          <Link
            href="/profil"
            className="rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[var(--mist)]"
          >
            Mon profil
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-5">
        <Panel className="xl:col-span-3">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Informations du cabinet</h2>
              <p className="text-sm text-[var(--muted)]">Visible sur les pages RDV et factures</p>
            </div>
            <Badge tone="brand">{org.plan}</Badge>
          </div>
          <form action={updateCabinetAction} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Nom">
                <Input name="name" defaultValue={org.name} required />
              </Field>
            </div>
            <Field label="Email">
              <Input name="email" type="email" defaultValue={org.email || ""} />
            </Field>
            <Field label="Téléphone">
              <Input name="phone" defaultValue={org.phone || ""} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Adresse">
                <Input name="address" defaultValue={org.address || ""} />
              </Field>
            </div>
            <Field label="Ville">
              <Input name="city" defaultValue={org.city || ""} />
            </Field>
            <Field label="Code postal">
              <Input name="postalCode" defaultValue={org.postalCode || ""} />
            </Field>
            <Field label="SIRET">
              <Input name="siret" defaultValue={org.siret || ""} />
            </Field>
            <Field label="RPPS">
              <Input name="rpps" defaultValue={org.rpps || ""} />
            </Field>
            <Field label="ADELI">
              <Input name="adeli" defaultValue={org.adeli || ""} />
            </Field>
            <Field label="Tarif séance (€)">
              <Input
                name="sessionPrice"
                type="number"
                step="0.01"
                defaultValue={org.sessionPrice}
              />
            </Field>
            <Field label="Durée séance (min)">
              <Input
                name="sessionDuration"
                type="number"
                defaultValue={org.sessionDuration}
              />
            </Field>
            <div className="sm:col-span-2 flex items-center gap-3 rounded-xl bg-[var(--mist)]/70 px-3 py-3">
              <input
                id="bookingOpen"
                name="bookingOpen"
                type="checkbox"
                defaultChecked={org.bookingOpen}
                className="h-4 w-4"
              />
              <label htmlFor="bookingOpen" className="text-sm font-medium">
                Activer la réservation en ligne
              </label>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">Enregistrer le cabinet</Button>
            </div>
          </form>
        </Panel>

        <div className="space-y-6 xl:col-span-2">
          <Panel>
            <h2 className="mb-3 text-lg font-semibold">Liens publics</h2>
            <div className="space-y-4">
              <div className="rounded-xl bg-[var(--surface-2)] p-3 text-sm">
                <p className="font-semibold">Page RDV</p>
                <Link href={`/rdv/${org.slug}`} className="text-[var(--brand)] hover:underline">
                  /rdv/{org.slug}
                </Link>
              </div>
              <BookingQr slug={org.slug} />
              <div className="rounded-xl bg-[var(--surface-2)] p-3 text-sm">
                <p className="font-semibold">App patient</p>
                <Link href="/patient/login" className="text-[var(--brand)] hover:underline">
                  /patient/login
                </Link>
              </div>
            </div>
          </Panel>

          <Panel>
            <h2 className="mb-1 text-lg font-semibold">Abonnement</h2>
            <p className="mb-4 text-sm text-[var(--muted)]">
              {process.env.STRIPE_SECRET_KEY
                ? "Checkout Stripe actif"
                : "Mode simulation — ajoutez STRIPE_SECRET_KEY pour activer"}
            </p>
            <div className="space-y-2.5">
              {plans.map((plan) => (
                <form
                  key={plan.id}
                  action={createSubscriptionCheckoutAction.bind(null, plan.id)}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${
                    org.plan === plan.id
                      ? "border-[var(--brand)] bg-[var(--brand-soft)]/60"
                      : "border-[var(--line)] bg-white"
                  }`}
                >
                  <div>
                    <p className="font-semibold">
                      {plan.name}
                      <span className="ml-2 text-[var(--muted)]">{plan.price}</span>
                    </p>
                    <p className="text-xs text-[var(--muted)]">{plan.desc}</p>
                  </div>
                  <Button type="submit" variant={org.plan === plan.id ? "secondary" : "primary"}>
                    {org.plan === plan.id ? "Actuel" : "Choisir"}
                  </Button>
                </form>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
