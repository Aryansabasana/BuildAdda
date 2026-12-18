"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organization, setOrganization] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, organization }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        setLoading(false);
        return;
      }
      router.push(`/verify-email?token=${encodeURIComponent(data.verificationToken || "")}`);
      router.refresh();
    } catch {
      setError("Network error during registration.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-14 md:py-20">
        <div className="max-w-xl mx-auto">
          <p className="editorial-label text-[#FF5500] mb-3">01 // Participant Registration</p>
          <h1 className="arena-display text-[50px] md:text-[64px] text-[#F8FAFC]">
            Create your <span className="text-[#C8FF00]">account.</span>
          </h1>
          <p className="mt-3 text-[15px] text-[#B4BCCB]">
            Join BuildAdda as a participant to discover upcoming hackathons, form squads, and submit
            projects.
          </p>

          <div className="mt-8 border-t border-[#232734] pt-8 space-y-5">
            <GoogleAuthButton label="Sign up with Google" />

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[#232734]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7C8598]">
                Or register with email
              </span>
              <div className="h-px flex-1 bg-[#232734]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="border border-[#FF5500] bg-[#FF5500]/10 px-4 py-3 text-[13px] text-[#F8FAFC]">
                {error}
              </div>
            )}

            <div>
              <label className="editorial-label block mb-2" htmlFor="reg-name">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="editorial-label block mb-2" htmlFor="reg-email">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="editorial-label block mb-2" htmlFor="reg-org">
                University or Organization (Optional)
              </label>
              <input
                id="reg-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="University or company"
                className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="editorial-label block mb-2" htmlFor="reg-password">
                Password (Minimum 6 characters)
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a secure password"
                className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
              />
            </div>

              <Button type="submit" disabled={loading} variant="primary" size="lg" className="w-full">
                <span>{loading ? "Creating Account..." : "Continue to Verification"}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </form>
          </div>

          <p className="mt-6 text-[13px] text-[#7C8598]">
            Already registered?{" "}
            <Link
              href="/login"
              className="text-[#C8FF00] font-medium underline underline-offset-4 hover:text-[#FF5500]"
            >
              Sign in instead
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
