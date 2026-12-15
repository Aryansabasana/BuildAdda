"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Zap } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

const demoAccounts = [
  { label: "Participant", email: "builder@hackora.dev", note: "Elena Vance · Active squads & certs" },
  { label: "Organizer", email: "organizer@hackora.dev", note: "Maya Lin · Foundry Systems" },
  { label: "Judge", email: "priya@hackora.dev", note: "Priya Sharma · Assigned rubrics" },
  { label: "Administrator", email: "admin@hackora.dev", note: "Aarav Mehta · Platform ops" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitLogin(loginEmail: string, loginPassword: string, targetOverride?: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setLoading(false);
        return;
      }

      if (targetOverride) {
        router.push(targetOverride);
      } else if (data.user.role === "admin") {
        router.push("/admin");
      } else if (data.user.role === "organizer") {
        router.push("/organizer");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitLogin(email, password);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 lg:pr-8">
            <p className="editorial-label text-[#FF5500] mb-3">01 // Arena Access</p>
            <h1 className="arena-display text-[50px] md:text-[64px] text-[#F8FAFC]">
              Sign in to <span className="text-[#C8FF00]">HACKORA.</span>
            </h1>
            <p className="mt-3 text-[15px] text-[#B4BCCB] leading-relaxed">
              Access your builder console, squad invite codes, organizer command center, or
              judging portal.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5 border-t border-[#232734] pt-8">
              {error && (
                <div className="border border-[#FF5500] bg-[#FF5500]/10 px-4 py-3 text-[13px] text-[#F8FAFC]">
                  {error}
                </div>
              )}

              <div>
                <label className="editorial-label block mb-2" htmlFor="login-email">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="editorial-label" htmlFor="login-password">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="font-mono text-[11px] text-[#38BDF8] hover:text-[#C8FF00] underline underline-offset-4"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>

              <Button type="submit" disabled={loading} variant="primary" size="lg" className="w-full">
                <Zap className="w-4 h-4" />
                <span>{loading ? "Authenticating..." : "Enter Arena"}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </form>

            <p className="mt-6 text-[13px] text-[#7C8598]">
              New to HACKORA?{" "}
              <Link
                href="/register"
                className="text-[#C8FF00] font-medium underline underline-offset-4 hover:text-[#FF5500]"
              >
                Create an account
              </Link>
            </p>
          </div>

          <div className="lg:col-span-6 border border-[#232734] bg-[#0D0F14] p-7 md:p-9">
            <p className="editorial-label text-[#38BDF8] mb-2">Quick Role Switchboard</p>
            <h2 className="arena-display text-[34px] text-[#F8FAFC] mb-2">
              Instant <span className="text-[#FF5500]">sandbox access.</span>
            </h2>
            <p className="text-[13px] text-[#B4BCCB] mb-6 leading-relaxed">
              Launch directly into any seeded role to test real MongoDB teams, organizer analytics,
              judging rubrics, and admin governance.
            </p>

            <div className="border border-[#232734] divide-y divide-[#232734] bg-[#07070A]">
              {demoAccounts.map((acc) => (
                <div
                  key={acc.email}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-[#141720] transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#FF5500]">
                        {acc.label}
                      </span>
                      <span className="font-mono text-[12px] text-[#F8FAFC]">{acc.email}</span>
                    </div>
                    <p className="text-[12px] text-[#7C8598] mt-0.5">{acc.note}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={loading}
                    onClick={() =>
                      submitLogin(
                        acc.email,
                        "Hackora123!",
                        acc.label === "Judge" ? "/judge" : undefined
                      )
                    }
                  >
                    Enter
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
