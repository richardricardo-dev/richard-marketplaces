import Stripe from "stripe";
import { getSupabaseClient } from "@/lib/supabase";

export const recordCompletedCheckout = async (
  session: Stripe.Checkout.Session
) => {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const listingId = session.metadata?.listing_id ?? null;
  const listingTitle = session.metadata?.listing_title ?? null;
  const category = session.metadata?.category ?? null;
  const sellerEmail = session.metadata?.seller_email ?? "";
  const stripeAccountId = session.metadata?.stripe_account_id ?? null;
  const platformFeeCents = Number(session.metadata?.platform_fee_cents ?? "0");
  const amountTotalCents = session.amount_total ?? 0;

  const buyerEmail =
    session.customer_details?.email ?? session.customer_email ?? null;

  const orderPayload = {
    listing_id: listingId,
    listing_title: listingTitle,
    category,
    buyer_email: buyerEmail,
    seller_email: sellerEmail,
    stripe_account_id: stripeAccountId,
    stripe_session_id: session.id,
    amount: Number((amountTotalCents / 100).toFixed(2)),
    platform_fee: Number((platformFeeCents / 100).toFixed(2)),
    status: "completed",
  };

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .upsert(orderPayload, { onConflict: "stripe_session_id" })
    .select("*")
    .single();

  if (orderError) {
    throw new Error(`Failed to record order: ${orderError.message}`);
  }

  if (listingId) {
    await supabase
      .from("listings")
      .update({ status: "sold" })
      .eq("id", listingId);
  }

  return order;
};
