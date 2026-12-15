"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [devTokenNote, setDevTokenNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Unable to issue reset token.");
      return;
    }
    if (data.devResetToken) {
      setToken(data.devResetToken);
      setDevTokenNote(data.devResetToken);
    }
    setStep("reset");
  }

  async function submitNewPassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, newPassword }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Failed to reset password.");
      return;
    }
    setStep("done");
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-14 md:py-20">
        <div className="max-w-lg mx-auto">
          <p className="editorial-label text-[#FF5500] mb-3">Account Recovery</p>
          <h1 className="arena-display text-[48px] text-[#F8FAFC]">
            Reset your <span className="text-[#C8FF00]">password.</span>
          </h1>

          {error && (
            <div className="mt-6 border border-[#FF5500] bg-[#FF5500]/10 px-4 py-3 text-[13px] text-[#F8FAFC]">
              {error}
            </div>
          )}

          {step === "request" && (
            <form onSubmit={requestReset} className="mt-8 space-y-5 border-t border-[#232734] pt-8">
              <div>
                <label className="editorial-label block mb-2" htmlFor="fp-email">
                  Registered Email
                </label>
                <input
                  id="fp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
              <Button type="submit" disabled={loading} variant="primary" size="lg" className="w-full">
                {loading ? "Generating Token..." : "Generate Reset Token"}
              </Button>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={submitNewPassword} className="mt-8 space-y-5 border-t border-[#232734] pt-8">
              {devTokenNote && (
                <div className="border border-[#38BDF8]/40 bg-[#0D0F14] p-4 text-[12px]">
                  <p className="editorial-label text-[#38BDF8] mb-1">Local Verification Token Issued</p>
                  <p className="font-mono text-[#F8FAFC] break-all">{devTokenNote}</p>
                </div>
              )}
              <div>
                <label className="editorial-label block mb-2" htmlFor="fp-token">
                  Reset Token
                </label>
                <input
                  id="fp-token"
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 font-mono text-[13px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="editorial-label block mb-2" htmlFor="fp-newpass">
                  New Password
                </label>
                <input
                  id="fp-newpass"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
              <Button type="submit" disabled={loading} variant="primary" size="lg" className="w-full">
                {loading ? "Updating..." : "Update Password"}
              </Button>
            </form>
          )}

          {step === "done" && (
            <div className="mt-8 border border-[#C8FF00]/40 bg-[#0D0F14] p-8">
              <p className="editorial-label text-[#C8FF00] mb-2">Recovery Complete</p>
              <p className="text-[15px] text-[#F8FAFC] mb-6">
                Your password has been updated. You can now sign in with your new credentials.
              </p>
              <Button href="/login" variant="primary">
                Return to Sign In
              </Button>
            </div>
          )}

          <div className="mt-6">
            <Link href="/login" className="font-mono text-[12px] text-[#7C8598] hover:text-[#C8FF00]">
              ← Back to Login
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
