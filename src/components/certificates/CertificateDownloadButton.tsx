"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { downloadCertificatePdf, type CertificatePdfData } from "@/lib/certificate-pdf";

export function CertificateDownloadButton({ cert }: { cert: CertificatePdfData }) {
  return (
    <Button onClick={() => downloadCertificatePdf(cert)} variant="primary" size="md">
      <Download className="w-4 h-4" /> Download Verified PDF
    </Button>
  );
}
