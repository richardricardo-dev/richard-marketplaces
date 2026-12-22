import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { getSupabaseClient } from "@/lib/supabase";

export const POST = async (req: NextRequest) => {
  try {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase is not configured." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const listingId = body?.listingId as string | undefined;
    const listingTitle = body?.listingTitle as string | undefined;
    const buyerEmail =
      typeof body?.buyerEmail === "string" ? body.buyerEmail.trim() : "";
    const sellerEmail =
      typeof body?.sellerEmail === "string" ? body.sellerEmail.trim() : "";
    const message =
      typeof body?.message === "string" ? body.message.trim() : "";

    if (!listingId || !buyerEmail || !sellerEmail || !message) {
      return NextResponse.json(
        { error: "All message fields are required." },
        { status: 400 }
      );
    }

    const { error: insertError } = await supabase.from("messages").insert({
      listing_id: listingId,
      buyer_email: buyerEmail,
      seller_email: sellerEmail,
      message,
    });

    if (insertError) {
      return NextResponse.json(
        { error: insertError.message },
        { status: 500 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    let emailSent = false;

    if (resendApiKey) {
      const resend = new Resend(resendApiKey);
      const fromAddress =
        process.env.RESEND_FROM_EMAIL?.trim() ||
        "Marketplace <onboarding@resend.dev>";

      const { error: emailError } = await resend.emails.send({
        from: fromAddress,
        to: sellerEmail,
        replyTo: buyerEmail,
        subject: `New inquiry about "${listingTitle || "your listing"}"`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #111827;">
            <h2 style="margin-bottom: 8px;">You have a new message on Marketplace</h2>
            <p><strong>Item:</strong> ${listingTitle || "Marketplace Listing"}</p>
            <p><strong>From:</strong> ${buyerEmail}</p>
            <div style="margin-top: 12px; padding: 12px; background: #f3f4f6; border-radius: 8px;">
              ${message.replace(/\n/g, "<br />")}
            </div>
            <p style="margin-top: 16px; font-size: 12px; color: #6b7280;">
              Reply directly to this email to respond to the buyer.
            </p>
          </div>
        `,
      });

      if (!emailError) {
        emailSent = true;
      }
    }

    return NextResponse.json({ success: true, emailSent });
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : "Failed to send message.";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
};
