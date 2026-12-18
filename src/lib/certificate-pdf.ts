import { jsPDF } from "jspdf";

export interface CertificatePdfData {
  certificateId: string;
  recipientName: string;
  hackathonTitle: string;
  organizerName: string;
  type: "winner" | "finalist" | "participant";
  awardTitle: string;
  projectName?: string;
  issuedAt: string;
}

export function downloadCertificatePdf(cert: CertificatePdfData): void {
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "pt",
    format: "a4",
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Editorial white background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, width, height, "F");

  // Outer architectural frame
  doc.setDrawColor(17, 17, 17);
  doc.setLineWidth(1.5);
  doc.rect(36, 36, width - 72, height - 72);

  // Inner hairline frame
  doc.setDrawColor(231, 231, 231);
  doc.setLineWidth(0.75);
  doc.rect(46, 46, width - 92, height - 92);

  // Orange accent square mark next to BUILDADDA
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(17, 17, 17);
  doc.text("BUILDADDA", 72, 88, { charSpace: 3 });
  doc.setFillColor(255, 77, 28);
  doc.rect(182, 81, 6, 6, "F");

  // Certificate type label top right
  doc.setFont("courier", "normal");
  doc.setFontSize(10);
  doc.setTextColor(119, 119, 119);
  doc.text(`VERIFICATION ID: ${cert.certificateId}`, width - 72, 86, { align: "right" });

  // Horizontal rule
  doc.setDrawColor(231, 231, 231);
  doc.line(72, 112, width - 72, 112);

  // Award eyebrow
  doc.setFont("courier", "bold");
  doc.setFontSize(10);
  doc.setTextColor(255, 77, 28);
  doc.text(`OFFICIAL CREDENTIAL / ${cert.type.toUpperCase()}`, 72, 154, { charSpace: 1.5 });

  // Editorial serif title
  doc.setFont("times", "normal");
  doc.setFontSize(34);
  doc.setTextColor(17, 17, 17);
  doc.text("Certificate of Achievement", 72, 198);

  // Statement
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(85, 85, 85);
  doc.text("This certifies that", 72, 240);

  // Recipient name
  doc.setFont("times", "italic");
  doc.setFontSize(42);
  doc.setTextColor(17, 17, 17);
  doc.text(cert.recipientName, 72, 290);

  // Award details
  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(68, 68, 68);
  const awardLine = cert.projectName
    ? `has been awarded ${cert.awardTitle} for the project "${cert.projectName}"`
    : `has been awarded ${cert.awardTitle}`;
  doc.text(awardLine, 72, 334);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(17, 17, 17);
  doc.text(`at ${cert.hackathonTitle}`, 72, 360);

  // Bottom rule
  doc.setDrawColor(231, 231, 231);
  doc.line(72, height - 138, width - 72, height - 138);

  // Signatures & Issue metadata
  const issueDateStr = new Date(cert.issuedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  doc.setFont("courier", "normal");
  doc.setFontSize(9);
  doc.setTextColor(119, 119, 119);
  doc.text("ORGANIZING BODY", 72, height - 112);
  doc.text("DATE ISSUED", 310, height - 112);
  doc.text("PUBLIC VERIFICATION", 530, height - 112);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(17, 17, 17);
  doc.text(cert.organizerName, 72, height - 92);
  doc.text(issueDateStr, 310, height - 92);
  doc.setFont("courier", "normal");
  doc.setFontSize(10);
  doc.text(`/verify/${cert.certificateId}`, 530, height - 92);

  doc.save(`${cert.certificateId}-${cert.recipientName.replace(/\s+/g, "-").toLowerCase()}.pdf`);
}
