"use client";

import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, CreditCard, ExternalLink, RefreshCw } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";

interface ConnectStatus {
  connected: boolean;
  chargesEnabled: boolean;
  onboardingCompleted: boolean;
  stripeAccountId: string | null;
}

const ConnectContent = () => {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? "";
  const isSuccessReturn = searchParams.get("success") === "1";

  const [email, setEmail] = useState<string>(initialEmail);
  const [status, setStatus] = useState<ConnectStatus | null>(null);
  const [checking, setChecking] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const checkStatus = useCallback(async (targetEmail: string) => {
    if (!targetEmail.trim()) return;
    setChecking(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/stripe/connect/status?email=${encodeURIComponent(
          targetEmail.trim()
        )}`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to check Stripe status.");
      }
      setStatus(data as ConnectStatus);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to check status.");
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
      checkStatus(initialEmail);
    }
  }, [initialEmail, checkStatus]);

  const handleConnect = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/stripe/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Failed to start Stripe onboarding.");
      }

      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Onboarding failed.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
      <Sidebar activeNav="connect" />

      <section className="flex-1">
        <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-violet-700">
              <CreditCard className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                Connect with Stripe
              </h1>
              <p className="text-xs text-gray-500">
                Enter your seller email to receive payouts when buyers purchase
                your listings.
              </p>
            </div>
          </div>

          <form onSubmit={handleConnect} className="space-y-4">
            <div>
              <label
                htmlFor="seller-email"
                className="mb-1 block text-xs font-semibold text-gray-800"
              >
                Seller Email *
              </label>
              <input
                id="seller-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-violet-500 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-gray-400">
                Use the same email address you enter when creating listings.
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ExternalLink className="h-4 w-4" />
                {submitting ? "Redirecting to Stripe..." : "Connect with Stripe"}
              </button>

              {email.trim() && (
                <button
                  type="button"
                  onClick={() => checkStatus(email)}
                  disabled={checking}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`}
                  />
                  Check Status
                </button>
              )}
            </div>
          </form>

          {status && (
            <div className="mt-6 border-t border-gray-200 pt-5">
              {status.onboardingCompleted ? (
                <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                    <div className="space-y-1 text-xs text-green-800">
                      <p className="font-semibold">
                        {isSuccessReturn
                          ? "Stripe onboarding completed!"
                          : "Connected & Ready to Sell"}
                      </p>
                      <p>
                        All listings using <strong>{email}</strong> now show a{" "}
                        <strong>Buy Now</strong> button.
                      </p>
                      <div className="flex gap-3 pt-2">
                        <Link
                          href="/create/item"
                          className="font-semibold text-green-700 underline"
                        >
                          Create a listing
                        </Link>
                        <Link
                          href="/"
                          className="font-semibold text-green-700 underline"
                        >
                          Browse marketplace
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ) : status.connected ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                  <p className="font-semibold">Onboarding incomplete</p>
                  <p className="mt-1">
                    Click <strong>Connect with Stripe</strong> above to finish
                    onboarding.
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-xs text-gray-600">
                  No Stripe account connected for <strong>{email}</strong> yet.
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const ConnectPage = () => {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-gray-500">
          Loading...
        </div>
      }
    >
      <ConnectContent />
    </Suspense>
  );
};

export default ConnectPage;
