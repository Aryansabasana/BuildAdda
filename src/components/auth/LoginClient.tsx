"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, ShieldCheck, Zap } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

interface LoginClientProps {
  initialError?: string;
}

export function LoginClient({ initialError = "" }: LoginClientProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        setLoading(false);
        return;
      }

      if (data.user.role === "admin") {
        router.push("/admin");
      } else if (data.user.role === "organizer") {
        router.push("/organizer");
      } else if (data.user.role === "judge") {
        router.push("/judge");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 lg:pr-8">
            <p className="editorial-label text-[#FF5500] mb-3">01 // Arena Access</p>
            <h1 className="arena-display text-[50px] md:text-[64px] text-[#F8FAFC]">
              Sign in to <span className="text-[#C8FF00]">BuildAdda.</span>
            </h1>
            <p className="mt-3 text-[15px] text-[#B4BCCB] leading-relaxed">
              Sign in with Google or your registered email and password to enter your dashboard and
              manage your competitions.
            </p>

            <div className="mt-8 border-t border-[#232734] pt-8 space-y-5">
              {error && (
                <div className="border border-[#FF5500] bg-[#FF5500]/10 px-4 py-3 text-[13px] text-[#F8FAFC]">
                  {error}
                </div>
              )}

              <GoogleAuthButton label="Continue with Google" />

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[#232734]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7C8598]">
                  Or with email
                </span>
                <div className="h-px flex-1 bg-[#232734]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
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
                  <span>{loading ? "Authenticating..." : "Sign In"}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Button>
              </form>
            </div>

            <p className="mt-6 text-[13px] text-[#7C8598]">
              New to BuildAdda?{" "}
              <Link
                href="/register"
                className="text-[#C8FF00] font-medium underline underline-offset-4 hover:text-[#FF5500]"
              >
                Create a participant account
              </Link>
            </p>
          </div>

          <div className="lg:col-span-6 border border-[#232734] bg-[#0D0F14] p-7 md:p-9">
            <p className="editorial-label text-[#38BDF8] flex items-center gap-2 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C8FF00]" /> Builder Workspace
            </p>
            <h2 className="arena-display text-[34px] text-[#F8FAFC] mb-3">
              Ready to <span className="text-[#FF5500]">compete.</span>
            </h2>
            <p className="text-[14px] text-[#B4BCCB] leading-relaxed mb-6">
              Sign in once to access your personalized competition workspace, live event updates,
              and verifiable certificates.
            </p>
            <div className="border border-[#232734] bg-[#07070A] divide-y divide-[#232734]">
              {[
                {
                  title: "Upcoming Hackathons",
                  desc: "Discover active coding competitions and lock your registration before deadlines.",
                },
                {
                  title: "Squad Management",
                  desc: "Create a team, generate invite codes, and coordinate roles before code freeze.",
                },
                {
                  title: "Project Submissions",
                  desc: "Submit your GitHub repository, live deployment, demo video, and presentation deck.",
                },
                {
                  title: "Verified Certificates",
                  desc: "Access official competition credentials and downloadable PDF awards.",
                },
              ].map((item) => (
                <div key={item.title} className="p-4">
                  <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#C8FF00]">
                    {item.title}
                  </div>
                  <p className="text-[13px] text-[#B4BCCB] mt-1">{item.desc}</p>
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
