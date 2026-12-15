import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { OrganizerDashboardClient } from "@/components/organizer/OrganizerDashboardClient";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Registration } from "@/models/Registration";
import { Team } from "@/models/Team";
import { Submission } from "@/models/Submission";
import { Sponsor } from "@/models/Sponsor";
import { JudgeAssignment } from "@/models/JudgeAssignment";
import { Certificate } from "@/models/Certificate";
import "@/models/User";

export const dynamic = "force-dynamic";

export default async function OrganizerPage() {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (user.role !== "organizer" && user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
        <Navbar
          initialUser={{
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            emailVerified: user.emailVerified,
          }}
        />
        <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-20">
          <div className="max-w-lg border border-[#232734] bg-[#0D0F14] p-8">
            <p className="editorial-label text-[#FF5500] mb-2">Role Restricted</p>
            <h1 className="arena-display text-[38px] text-[#F8FAFC]">
              Organizer access required.
            </h1>
            <p className="mt-3 text-[14px] text-[#B4BCCB] leading-relaxed">
              You are currently signed in as a <strong>Participant</strong>. Sign in with an
              Organizer account or register a new Organizer profile to host and manage hackathons.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/dashboard" variant="primary" size="sm">
                Go to Builder Console
              </Button>
              <Button href="/login" variant="secondary" size="sm">
                Switch Account
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const hackFilter = user.role === "admin" ? {} : { organizerId: user.id };
  const hackathons = await Hackathon.find(hackFilter).sort({ createdAt: -1 }).lean();
  const hackIds = hackathons.map((h) => h._id);

  const [registrations, teams, submissions, sponsors, judges, certificates] =
    hackIds.length > 0
      ? await Promise.all([
          Registration.find({ hackathonId: { $in: hackIds } })
            .populate("userId", "name email emailVerified organization title")
            .populate("teamId", "name inviteCode")
            .sort({ createdAt: -1 })
            .lean(),
          Team.find({ hackathonId: { $in: hackIds } }).sort({ createdAt: -1 }).lean(),
          Submission.find({ hackathonId: { $in: hackIds } })
            .populate("teamId", "name")
            .populate("userId", "name email")
            .sort({ averageScore: -1, createdAt: -1 })
            .lean(),
          Sponsor.find({ hackathonId: { $in: hackIds } }).lean(),
          JudgeAssignment.find({ hackathonId: { $in: hackIds } })
            .populate("userId", "name email organization title")
            .lean(),
          Certificate.find({ hackathonId: { $in: hackIds } }).sort({ issuedAt: -1 }).lean(),
        ])
      : [[], [], [], [], [], []];

  const verifiedParticipants = registrations.filter((r) => {
    const u = r.userId as unknown as { emailVerified?: boolean } | null;
    return Boolean(u?.emailVerified);
  }).length;

  const growthMap = new Map<string, number>();
  for (const r of registrations) {
    const label = new Date(r.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    growthMap.set(label, (growthMap.get(label) || 0) + 1);
  }

  const perEventStats = hackathons.map((h) => ({
    label: h.title.slice(0, 14),
    value: Math.max(
      h.registrationsCount || 0,
      registrations.filter((r) => String(r.hackathonId) === String(h._id)).length
    ),
    secondaryValue: submissions.filter((s) => String(s.hackathonId) === String(h._id)).length,
  }));

  const serialized = JSON.parse(
    JSON.stringify({
      hackathons,
      registrations,
      teams,
      submissions,
      sponsors,
      judges,
      certificates,
      analytics: {
        totalHackathons: hackathons.length,
        totalRegistrations: Math.max(
          registrations.length,
          hackathons.reduce((acc, h) => acc + (h.registrationsCount || 0), 0)
        ),
        trackedRegistrations: registrations.length,
        totalTeams: teams.length,
        verifiedParticipants,
        submissionCount: submissions.length,
        certificatesIssued: certificates.length,
        growthSeries: Array.from(growthMap.entries())
          .slice(0, 8)
          .map(([label, value]) => ({ label, value })),
        perEventStats,
      },
    })
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar
        initialUser={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          emailVerified: user.emailVerified,
        }}
      />
      <main className="flex-1">
        <OrganizerDashboardClient initialData={serialized} />
      </main>
      <Footer />
    </div>
  );
}
