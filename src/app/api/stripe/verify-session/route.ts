import { NextRequest, NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";
import { getSupabaseClient } from "@/lib/supabase";
import { recordCompletedCheckout } from "@/lib/orders";

export const GET = async (req: NextRequest) => {
  try {
    const stripe = getStripeClient();
    const supabase = getSupabaseClient();

    const sessionId = req.nextUrl.searchParams.get("session_id");
    const listingId = req.nextUrl.searchParams.get("listing_id");

    if (!sessionId || !listingId) {
      return NextResponse.json(
        { error: "session_id and listing_id are required." },
        { status: 400 }
      );
    }

    if (!stripe || !supabase) {
      return NextResponse.json(
        { error: "Stripe or Supabase is not configured." },
        { status: 500 }
      );
    }

    const { data: existingOrder } = await supabase
      .from("orders")
      .select("*")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();

    if (existingOrder) {
      return NextResponse.json({ order: existingOrder });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Payment has not been completed yet." },
        { status: 400 }
      );
    }

    const order = await recordCompletedCheckout(session);
    return NextResponse.json({ order });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to verify checkout session.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
