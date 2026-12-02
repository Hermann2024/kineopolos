import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";
import type { Plan } from "@prisma/client";

export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ error: "Stripe non configuré" }, { status: 501 });
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const body = await req.text();
  let event;

  try {
    if (secret) {
      const sig = req.headers.get("stripe-signature");
      if (!sig) {
        return NextResponse.json({ error: "Signature manquante" }, { status: 400 });
      }
      event = stripe.webhooks.constructEvent(body, sig, secret);
    } else {
      event = JSON.parse(body);
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook invalide" },
      { status: 400 },
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as {
      id: string;
      metadata?: Record<string, string>;
      customer?: string;
      subscription?: string;
      payment_intent?: string;
    };
    const meta = session.metadata || {};

    if (meta.type === "invoice" && meta.invoiceId) {
      await prisma.invoice.updateMany({
        where: { id: meta.invoiceId },
        data: {
          status: "PAID",
          paidAt: new Date(),
          paymentMethod: "Stripe",
          stripeSessionId: session.id,
          stripePaymentId:
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : null,
        },
      });
    }

    if (meta.type === "subscription" && meta.organizationId && meta.plan) {
      await prisma.organization.update({
        where: { id: meta.organizationId },
        data: {
          plan: meta.plan as Plan,
          stripeCustomerId:
            typeof session.customer === "string" ? session.customer : undefined,
          stripeSubId:
            typeof session.subscription === "string"
              ? session.subscription
              : undefined,
        },
      });
    }
  }

  return NextResponse.json({ received: true });
}
