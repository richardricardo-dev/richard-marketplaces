import { NextRequest, NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";
import { getSupabaseClient } from "@/lib/supabase";

export const GET = async (req: NextRequest) => {
  try {
    const stripe = getStripeClient();
    const supabase = getSupabaseClient();
    const email = req.nextUrl.searchParams.get("email")?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Email query parameter is required." },
        { status: 400 }
      );
    }

    if (!supabase || !stripe) {
      return NextResponse.json(
        { error: "Stripe or Supabase is not configured." },
        { status: 500 }
      );
    }

    const { data: seller } = await supabase
      .from("sellers")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (!seller) {
      return NextResponse.json({
        connected: false,
        chargesEnabled: false,
        onboardingCompleted: false,
        stripeAccountId: null,
      });
    }

    let chargesEnabled = false;
    let onboardingCompleted = false;

    try {
      const v2Account = await stripe.v2.core.accounts.retrieve(
        seller.stripe_account_id,
        { include: ["configuration.merchant", "requirements"] }
      );
      const cardPaymentsStatus =
        v2Account.configuration?.merchant?.capabilities?.card_payments?.status;
      chargesEnabled = cardPaymentsStatus === "active";
      const hasCurrentlyDue = Boolean(
        v2Account.requirements?.entries?.some(
          (entry) => entry.minimum_deadline?.status === "currently_due"
        )
      );
      onboardingCompleted = chargesEnabled || !hasCurrentlyDue;
    } catch {
      const v1Account = await stripe.accounts.retrieve(seller.stripe_account_id);
      chargesEnabled = Boolean(v1Account.charges_enabled);
      onboardingCompleted = Boolean(
        v1Account.charges_enabled || v1Account.details_submitted
      );
    }

    await supabase
      .from("sellers")
      .update({
        charges_enabled: chargesEnabled,
        onboarding_completed: onboardingCompleted,
        updated_at: new Date().toISOString(),
      })
      .eq("email", email);

    return NextResponse.json({
      connected: true,
      chargesEnabled,
      onboardingCompleted,
      stripeAccountId: seller.stripe_account_id,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to check Stripe status.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
