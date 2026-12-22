import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
const appUrl = process.env.APP_URL || "https://YOUR-APP.vercel.app";

if (!secretKey) {
  console.error("Missing STRIPE_SECRET_KEY in environment");
  process.exit(1);
}

const stripe = new Stripe(secretKey);

const endpoint = await stripe.webhookEndpoints.create({
  url: `${appUrl.replace(/\/$/, "")}/api/stripe/webhook`,
  connect: false,
  enabled_events: ["checkout.session.completed"],
});

console.log("Webhook created:", endpoint.id);
console.log("Signing secret:", endpoint.secret);
