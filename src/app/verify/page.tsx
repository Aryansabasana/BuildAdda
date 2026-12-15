"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

export default function VerifyIndexPage() {
  const router = useRouter();
  const [certId, setCertId] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!certId.trim()) return;
    router.push(`/verify/${encodeURIComponent(certId.trim().toUpperCase())}`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-16 md:py-24">
        <div className="max-w-xl mx-auto">
          <p className="editorial-label text-[#38BDF8] flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-[#C8FF00]" />
            Public Credential Registry
          </p>
          <h1 className="arena-display text-[48px] md:text-[62px] text-[#F8FAFC]">
            Verify a <span className="text-[#C8FF00]">certificate.</span>
          </h1>
          <p className="mt-3 text-[15px] text-[#B4BCCB] leading-relaxed">
            Enter a HACKORA certificate identifier to verify its authenticity, recipient, award
            tier, and issuing hackathon.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4 border-t border-[#232734] pt-8">
            <div>
              <label className="editorial-label block mb-2" htmlFor="cert-id-input">
                Certificate Verification ID
              </label>
              <input
                id="cert-id-input"
                type="text"
                required
                value={certId}
                onChange={(e) => setCertId(e.target.value)}
                placeholder="HKR-2026-9A14-001"
                className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 font-mono text-[14px] text-[#F8FAFC] uppercase focus:border-[#C8FF00] focus:outline-none"
              />
            </div>
            <Button type="submit" variant="primary" size="lg" className="w-full">
              <span>Verify Credential</span>
              <ArrowUpRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="mt-8 border border-[#232734] bg-[#0D0F14] p-5">
            <p className="editorial-label text-[#FF5500] mb-2">Sample Registry Records</p>
            <div className="flex flex-wrap gap-4 font-mono text-[12px] text-[#38BDF8]">
              <Link href="/verify/HKR-2026-9A14-001" className="underline hover:text-[#C8FF00]">
                HKR-2026-9A14-001
              </Link>
              <Link href="/verify/HKR-2026-9A14-002" className="underline hover:text-[#C8FF00]">
                HKR-2026-9A14-002
              </Link>
              <Link href="/verify/HKR-2026-4C81-003" className="underline hover:text-[#C8FF00]">
                HKR-2026-4C81-003
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
