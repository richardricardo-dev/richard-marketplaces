import { NextRequest, NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";
import { getSupabaseClient } from "@/lib/supabase";

export const POST = async (req: NextRequest) => {
  try {
    const stripe = getStripeClient();
    const supabase = getSupabaseClient();

    if (!stripe) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is not configured." },
        { status: 500 }
      );
    }

    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email) {
      return NextResponse.json(
        { error: "Seller email is required." },
        { status: 400 }
      );
    }

    const { data: existingSeller } = await supabase
      .from("sellers")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    let accountId = existingSeller?.stripe_account_id as string | undefined;

    if (!accountId) {
      const account = await stripe.v2.core.accounts.create({
        contact_email: email,
        identity: { country: "US" },
        dashboard: "full",
        defaults: {
          responsibilities: {
            fees_collector: "stripe",
            losses_collector: "stripe",
          },
        },
        configuration: {
          merchant: {
            capabilities: {
              card_payments: { requested: true },
            },
          },
          recipient: {
            capabilities: {
              stripe_balance: {
                stripe_transfers: { requested: true },
              },
            },
          },
        },
      });
      accountId = account.id;

      const { error: upsertError } = await supabase.from("sellers").upsert({
        email,
        stripe_account_id: accountId,
        charges_enabled: false,
        onboarding_completed: false,
        updated_at: new Date().toISOString(),
      });

      if (upsertError) {
        return NextResponse.json(
          { error: upsertError.message },
          { status: 500 }
        );
      }
    }

    const origin = req.nextUrl.origin;
    const encodedEmail = encodeURIComponent(email);

    const accountLink = await stripe.v2.core.accountLinks.create({
      account: accountId,
      use_case: {
        type: "account_onboarding",
        account_onboarding: {
          refresh_url: `${origin}/connect?email=${encodedEmail}&refresh=1`,
          return_url: `${origin}/connect?email=${encodedEmail}&success=1`,
        },
      },
    });

    return NextResponse.json({
      url: accountLink.url,
      accountId,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to start Stripe onboarding.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
