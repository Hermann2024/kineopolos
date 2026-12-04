import Link from "next/link";
import { Building2, Link2, CreditCard } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, Button, Field, Input, PageHeader, Panel, PanelTitle, SecondaryLink } from "@/components/ui";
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
        title="Cabinet"
        subtitle="Identité légale, tarifs, réservation publique et abonnement"
        actions={<SecondaryLink href="/profil">Mon profil</SecondaryLink>}
      />

      <div className="grid gap-6 xl:grid-cols-5">
        <Panel className="xl:col-span-3">
          <PanelTitle
            meta={<Badge tone="brand">{org.plan}</Badge>}
          >
            <span className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-dark)]">
                <Building2 className="h-5 w-5" />
              </span>
              Informations du cabinet
            </span>
          </PanelTitle>
          <p className="mb-5 -mt-2 text-sm text-[var(--muted)]">
            Visible sur les pages RDV et factures
          </p>

          <form action={updateCabinetAction} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <p className="section-title mb-3">Identité</p>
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

            <div className="sm:col-span-2 pt-2">
              <p className="section-title mb-3">Références pro</p>
            </div>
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

            <div className="sm:col-span-2 flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3.5">
              <input
                id="bookingOpen"
                name="bookingOpen"
                type="checkbox"
                defaultChecked={org.bookingOpen}
                className="h-4 w-4"
              />
              <label htmlFor="bookingOpen" className="text-sm font-medium text-[var(--ink)]">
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
            <PanelTitle>
              <span className="inline-flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--mist)] text-[var(--brand)]">
                  <Link2 className="h-4 w-4" />
                </span>
                Liens publics
              </span>
            </PanelTitle>
            <div className="space-y-3">
              <div className="public-link-tile">
                <p className="public-link-tile-label">Page RDV</p>
                <Link href={`/rdv/${org.slug}`} className="public-link-tile-path">
                  /rdv/{org.slug}
                </Link>
                <p className="public-link-tile-hint">
                  Lien de réservation à partager aux patients.
                </p>
              </div>
              <div className="public-link-tile">
                <p className="public-link-tile-label">Salle d’attente</p>
                <Link href={`/salle/${org.slug}`} className="public-link-tile-path">
                  /salle/{org.slug}
                </Link>
                <p className="public-link-tile-hint">Check-in à l’arrivée au cabinet.</p>
              </div>
              <div className="list-card">
                <BookingQr slug={org.slug} />
              </div>
              <div className="public-link-tile">
                <p className="public-link-tile-label">App patient</p>
                <Link href="/patient/login" className="public-link-tile-path">
                  /patient/login
                </Link>
                <p className="public-link-tile-hint">Espace suivi patient (email + PIN).</p>
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelTitle>
              <span className="inline-flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--mist)] text-[var(--accent-deep)]">
                  <CreditCard className="h-4 w-4" />
                </span>
                Abonnement
              </span>
            </PanelTitle>
            <p className="mb-4 -mt-2 text-sm text-[var(--muted)]">
              {process.env.STRIPE_SECRET_KEY
                ? "Checkout Stripe actif"
                : "Mode simulation — ajoutez STRIPE_SECRET_KEY pour activer"}
            </p>
            <div className="space-y-2.5">
              {plans.map((plan) => {
                const current = org.plan === plan.id;
                return (
                  <form
                    key={plan.id}
                    action={createSubscriptionCheckoutAction.bind(null, plan.id)}
                    className={`list-card flex items-center justify-between gap-3 transition ${
                      current
                        ? "plan-card-current border-[var(--brand)] shadow-[var(--shadow-sm)]"
                        : "hover:border-[var(--brand)]/30"
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[var(--ink)]">
                        {plan.name}
                        <span className="ml-2 text-sm font-medium text-[var(--muted)]">
                          {plan.price}
                        </span>
                      </p>
                      <p className="text-xs text-[var(--muted)]">{plan.desc}</p>
                    </div>
                    <Button type="submit" variant={current ? "secondary" : "primary"}>
                      {current ? "Actuel" : "Choisir"}
                    </Button>
                  </form>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
