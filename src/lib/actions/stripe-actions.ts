"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { appUrl, getStripe, PLAN_PRICES } from "@/lib/stripe";
import type { Plan } from "@prisma/client";

export async function createInvoiceCheckoutAction(invoiceId: string) {
  const session = await requireSession();
  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, organizationId: session.organizationId },
    include: { patient: true, organization: true },
  });
  if (!invoice) throw new Error("Facture introuvable");
  if (invoice.status === "PAID") throw new Error("Déjà payée");

  const stripe = getStripe();
  if (!stripe) {
    // Mode démo sans clé Stripe : paiement simulé
    await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        status: "PAID",
        paidAt: new Date(),
        paymentMethod: "Stripe (simulation)",
        stripePaymentId: `sim_pi_${Date.now()}`,
      },
    });
    revalidatePath("/factures");
    redirect("/factures?paid=sim");
  }

  const checkout = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url: `${appUrl()}/factures?paid=1`,
    cancel_url: `${appUrl()}/factures?canceled=1`,
    customer_email: invoice.patient.email || undefined,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: Math.round(invoice.amount * 100),
          product_data: {
            name: invoice.description || `Facture ${invoice.number}`,
            description: `${invoice.organization.name} · ${invoice.number}`,
          },
        },
      },
    ],
    metadata: {
      invoiceId: invoice.id,
      organizationId: invoice.organizationId,
      type: "invoice",
    },
  });

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: { stripeSessionId: checkout.id, status: "SENT" },
  });

  if (!checkout.url) throw new Error("Checkout Stripe indisponible");
  redirect(checkout.url);
}

export async function createSubscriptionCheckoutAction(plan: Plan) {
  const session = await requireSession();
  if (plan === "ESSAI") {
    await prisma.organization.update({
      where: { id: session.organizationId },
      data: { plan: "ESSAI" },
    });
    revalidatePath("/parametres");
    return;
  }

  const price = PLAN_PRICES[plan];
  if (!price) throw new Error("Plan invalide");

  const stripe = getStripe();
  if (!stripe) {
    await prisma.organization.update({
      where: { id: session.organizationId },
      data: { plan },
    });
    revalidatePath("/parametres");
    redirect("/parametres?sub=sim");
  }

  const org = await prisma.organization.findUniqueOrThrow({
    where: { id: session.organizationId },
  });

  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    success_url: `${appUrl()}/parametres?sub=1`,
    cancel_url: `${appUrl()}/parametres?canceled=1`,
    customer: org.stripeCustomerId || undefined,
    customer_email: org.stripeCustomerId ? undefined : session.email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          recurring: { interval: "month" },
          unit_amount: price.amountCents,
          product_data: { name: price.label },
        },
      },
    ],
    metadata: {
      organizationId: org.id,
      plan,
      type: "subscription",
    },
  });

  if (!checkout.url) throw new Error("Checkout Stripe indisponible");
  redirect(checkout.url);
}

export async function simulateStripeWebhookPaid(invoiceId: string) {
  const session = await requireSession();
  await prisma.invoice.updateMany({
    where: { id: invoiceId, organizationId: session.organizationId },
    data: {
      status: "PAID",
      paidAt: new Date(),
      paymentMethod: "Stripe",
    },
  });
  revalidatePath("/factures");
}
