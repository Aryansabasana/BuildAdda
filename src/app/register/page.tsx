"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "organizer" ? "organizer" : "participant";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"participant" | "organizer">(initialRole);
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
        body: JSON.stringify({ name, email, password, role, organization }),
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
    <div className="max-w-xl mx-auto">
      <p className="editorial-label text-[#FF5500] mb-3">01 // Arena Enrollment</p>
      <h1 className="arena-display text-[50px] md:text-[64px] text-[#F8FAFC]">
        Create your <span className="text-[#C8FF00]">account.</span>
      </h1>
      <p className="mt-3 text-[15px] text-[#B4BCCB]">
        Join as a builder to compete and ship, or register as an organizer to host hackathons.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5 border-t border-[#232734] pt-8">
        {error && (
          <div className="border border-[#FF5500] bg-[#FF5500]/10 px-4 py-3 text-[13px] text-[#F8FAFC]">
            {error}
          </div>
        )}

        <div>
          <span className="editorial-label block mb-2">Account Role</span>
          <div className="grid grid-cols-2 border border-[#232734] divide-x divide-[#232734]">
            {[
              { key: "participant", title: "Participant", desc: "Join arenas, squads & submit" },
              { key: "organizer", title: "Organizer", desc: "Host & manage hackathons" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setRole(item.key as "participant" | "organizer")}
                className={`p-4 text-left transition-colors cursor-pointer ${
                  role === item.key
                    ? "bg-[#C8FF00] text-[#07070A]"
                    : "bg-[#0D0F14] text-[#F8FAFC] hover:bg-[#141720]"
                }`}
              >
                <div className="font-mono text-[13px] font-bold uppercase">{item.title}</div>
                <div
                  className={`text-[12px] mt-0.5 ${
                    role === item.key ? "text-[#07070A]/80" : "text-[#7C8598]"
                  }`}
                >
                  {item.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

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
            placeholder="Elena Vance"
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
            placeholder="elena@university.edu"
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
            placeholder={role === "organizer" ? "Foundry Systems" : "MIT CSAIL"}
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
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-14 md:py-20">
        <Suspense fallback={<div className="font-mono text-[12px] text-[#7C8598]">Loading form...</div>}>
          <RegisterForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
