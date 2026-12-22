import { NextRequest, NextResponse } from "next/server";
import { calculatePlatformFeeCents, getStripeClient } from "@/lib/stripe";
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
    const listingId = body?.listingId as string | undefined;

    if (!listingId) {
      return NextResponse.json(
        { error: "listingId is required." },
        { status: 400 }
      );
    }

    const { data: listing, error: listingError } = await supabase
      .from("listings")
      .select("*")
      .eq("id", listingId)
      .single();

    if (listingError || !listing) {
      return NextResponse.json(
        { error: "Listing not found." },
        { status: 404 }
      );
    }

    if (listing.status === "sold") {
      return NextResponse.json(
        { error: "This item has already been sold." },
        { status: 400 }
      );
    }

    const sellerEmail = String(listing.seller_email).trim().toLowerCase();
    const { data: seller } = await supabase
      .from("sellers")
      .select("*")
      .eq("email", sellerEmail)
      .maybeSingle();

    if (
      !seller?.stripe_account_id ||
      (!seller.onboarding_completed && !seller.charges_enabled)
    ) {
      return NextResponse.json(
        { error: "Seller has not completed Stripe onboarding yet." },
        { status: 400 }
      );
    }

    const amountCents = Math.round(Number(listing.price) * 100);
    if (amountCents < 50) {
      return NextResponse.json(
        { error: "Minimum checkout amount is $0.50." },
        { status: 400 }
      );
    }

    const feeCents = calculatePlatformFeeCents(amountCents);
    const origin = req.nextUrl.origin;

    try {
      await stripe.v2.core.accounts.update(seller.stripe_account_id, {
        configuration: {
          recipient: {
            capabilities: {
              stripe_balance: {
                stripe_transfers: { requested: true },
              },
            },
          },
        },
      });
    } catch {
      // Ignore if already configured or v1 account
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: listing.title,
              description: listing.description || undefined,
              images: listing.image_url ? [listing.image_url] : undefined,
            },
            unit_amount: amountCents,
          },
          quantity: 1,
        },
      ],
      payment_intent_data: {
        application_fee_amount: feeCents,
        transfer_data: {
          destination: seller.stripe_account_id,
        },
      },
      metadata: {
        listing_id: listing.id,
        listing_title: listing.title,
        category: listing.category,
        seller_email: sellerEmail,
        stripe_account_id: seller.stripe_account_id,
        platform_fee_cents: String(feeCents),
      },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}&listing_id=${listing.id}`,
      cancel_url: `${origin}/item/${listing.id}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create checkout session.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
