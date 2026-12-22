import Stripe from "stripe";

export const PLATFORM_FEE_PERCENT = 0.1;

let cachedStripe: Stripe | null = null;

export const getStripeClient = (): Stripe | null => {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) return null;

  if (!cachedStripe) {
    cachedStripe = new Stripe(secretKey);
  }

  return cachedStripe;
};

export const calculatePlatformFeeCents = (amountCents: number): number => {
  return Math.round(amountCents * PLATFORM_FEE_PERCENT);
};
