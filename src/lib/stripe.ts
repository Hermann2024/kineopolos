import Stripe from "stripe";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export const PLAN_PRICES: Record<
  string,
  { label: string; amountCents: number }
> = {
  SOLO: { label: "Kinéopolos Solo", amountCents: 3900 },
  CABINET: { label: "Kinéopolos Cabinet", amountCents: 7900 },
  CENTRE: { label: "Kinéopolos Centre", amountCents: 14900 },
};

export function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3002";
}
