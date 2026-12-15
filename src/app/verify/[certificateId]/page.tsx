import Link from "next/link";
import { Check, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Logo } from "@/components/ui/Logo";
import { StatusTag } from "@/components/ui/StatusTag";
import { Button } from "@/components/ui/Button";
import { CertificateDownloadButton } from "@/components/certificates/CertificateDownloadButton";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentUser } from "@/lib/auth";
import { Certificate } from "@/models/Certificate";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function VerifyCertificateDetailPage({
  params,
}: {
  params: Promise<{ certificateId: string }>;
}) {
  await ensureSeeded();
  const { certificateId } = await params;
  const currentUser = await getCurrentUser();
  const normalizedId = decodeURIComponent(certificateId).toUpperCase().trim();

  const cert = await Certificate.findOne({ certificateId: normalizedId }).lean();

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar
        initialUser={
          currentUser
            ? {
                id: currentUser.id,
                name: currentUser.name,
                email: currentUser.email,
                role: currentUser.role,
                emailVerified: currentUser.emailVerified,
              }
            : null
        }
      />

      <main className="flex-1 max-w-[1000px] mx-auto w-full px-5 md:px-10 py-14 md:py-20">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/verify" className="font-mono text-[12px] text-[#7C8598] hover:text-[#C8FF00]">
            ← Back to Verification Lookup
          </Link>
          <span className="font-mono text-[11px] text-[#38BDF8]">{normalizedId}</span>
        </div>

        {!cert || !cert.verified ? (
          <div className="border border-[#FF5500] bg-[#FF5500]/10 p-8 md:p-12">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase text-[#FF5500] mb-3">
              <ShieldAlert className="w-4 h-4" /> Unverified Identifier
            </div>
            <h1 className="arena-display text-[40px] text-[#F8FAFC]">
              No valid credential found for <span className="font-mono text-[#C8FF00]">{normalizedId}</span>.
            </h1>
            <p className="mt-3 text-[14px] text-[#B4BCCB]">
              Verify that the certificate ID was entered accurately or contact the organizing
              institution.
            </p>
            <div className="mt-6">
              <Button href="/verify" variant="primary" size="sm">
                Try Another ID
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="border border-[#C8FF00]/50 bg-[#C8FF00]/10 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold text-[#C8FF00]">
                <Check className="w-4 h-4" /> VERIFIED HACKORA CREDENTIAL
              </div>
              <span className="font-mono text-[12px] text-[#C8FF00]">
                ID: {cert.certificateId}
              </span>
            </div>

            {/* Futuristic Dark Arena Certificate Specimen */}
            <div className="border-2 border-[#C8FF00] bg-[#0D0F14] p-6 md:p-12 relative overflow-hidden">
              <div className="absolute inset-0 arena-grid-bg opacity-45 pointer-events-none" />
              <div className="relative border border-[#232734] bg-[#07070A]/90 p-6 md:p-10">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#232734]">
                  <Logo size="md" href="" />
                  <StatusTag tone={cert.type === "winner" ? "success" : "default"}>
                    {cert.type}
                  </StatusTag>
                </div>

                <div className="py-10">
                  <p className="editorial-label text-[#FF5500] mb-3">Certificate of Achievement</p>
                  <p className="text-[14px] text-[#7C8598]">This certifies that</p>
                  <h1 className="arena-display text-[48px] md:text-[68px] text-[#C8FF00] mt-2">
                    {cert.recipientName}
                  </h1>
                  <p className="mt-5 text-[16px] text-[#B4BCCB] leading-relaxed max-w-2xl">
                    has been formally awarded <strong className="text-[#F8FAFC]">{cert.awardTitle}</strong>
                    {cert.projectName ? (
                      <>
                        {" "}
                        for building <strong className="text-[#F8FAFC]">{cert.projectName}</strong>
                      </>
                    ) : null}{" "}
                    at <strong className="text-[#F8FAFC]">{cert.hackathonTitle}</strong>.
                  </p>
                </div>

                <div className="pt-6 border-t border-[#232734] grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <p className="editorial-label mb-1">Organizing Body</p>
                    <p className="text-[14px] font-semibold text-[#F8FAFC]">
                      {cert.organizerName}
                    </p>
                  </div>
                  <div>
                    <p className="editorial-label mb-1">Date Issued</p>
                    <p className="font-mono text-[13px] text-[#F8FAFC]">
                      {formatDate(cert.issuedAt)}
                    </p>
                  </div>
                  <div>
                    <p className="editorial-label mb-1">Verification Code</p>
                    <p className="font-mono text-[13px] text-[#38BDF8]">{cert.certificateId}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-[13px] text-[#7C8598]">
                Issued on {formatDate(cert.issuedAt)} and permanently recorded in the HACKORA
                MongoDB registry.
              </p>
              <CertificateDownloadButton
                cert={{
                  certificateId: cert.certificateId,
                  recipientName: cert.recipientName,
                  hackathonTitle: cert.hackathonTitle,
                  organizerName: cert.organizerName,
                  type: cert.type,
                  awardTitle: cert.awardTitle,
                  projectName: cert.projectName,
                  issuedAt: new Date(cert.issuedAt).toISOString(),
                }}
              />
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
