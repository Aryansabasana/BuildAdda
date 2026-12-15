"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Invalid verification token.");
      return;
    }
    setVerified(true);
  }

  async function handleResend() {
    setError("");
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resend: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to regenerate token.");
      return;
    }
    if (data.verificationToken) {
      setToken(data.verificationToken);
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <p className="editorial-label text-[#FF5500] mb-3">02 // Email Verification</p>
      <h1 className="arena-display text-[48px] text-[#F8FAFC]">
        Verify your <span className="text-[#C8FF00]">address.</span>
      </h1>
      <p className="mt-3 text-[15px] text-[#B4BCCB]">
        Confirm your verification token to activate verified builder credentials and arena alerts.
      </p>

      {error && (
        <div className="mt-6 border border-[#FF5500] bg-[#FF5500]/10 px-4 py-3 text-[13px] text-[#F8FAFC]">
          {error}
        </div>
      )}

      {verified ? (
        <div className="mt-8 border border-[#C8FF00]/50 bg-[#0D0F14] p-8">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#C8FF00] mb-3">
            <Check className="w-4 h-4" /> Email Verified
          </div>
          <p className="text-[15px] text-[#F8FAFC] mb-6">
            Your email is verified. Complete your builder identity next.
          </p>
          <Button onClick={() => router.push("/profile-setup")} variant="primary">
            Complete Profile Setup
          </Button>
        </div>
      ) : (
        <form onSubmit={handleVerify} className="mt-8 space-y-5 border-t border-[#232734] pt-8">
          <div>
            <label className="editorial-label block mb-2" htmlFor="verify-token">
              Verification Token
            </label>
            <input
              id="verify-token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste verification token"
              className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 font-mono text-[13px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={loading} variant="primary" className="flex-1">
              {loading ? "Verifying..." : "Verify Email"}
            </Button>
            <Button type="button" onClick={handleResend} variant="secondary">
              Issue New Token
            </Button>
          </div>
          <div className="pt-2">
            <Button href="/profile-setup" variant="ghost" size="sm">
              Skip for now →
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-14 md:py-20">
        <Suspense fallback={<div className="font-mono text-[12px] text-[#7C8598]">Loading...</div>}>
          <VerifyEmailContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
