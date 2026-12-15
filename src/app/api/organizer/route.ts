import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Registration } from "@/models/Registration";
import { Team } from "@/models/Team";
import { Submission } from "@/models/Submission";
import { Sponsor } from "@/models/Sponsor";
import { JudgeAssignment } from "@/models/JudgeAssignment";
import { Certificate } from "@/models/Certificate";
import "@/models/User";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "organizer" && user.role !== "admin") {
      return NextResponse.json({ error: "Organizer access required" }, { status: 403 });
    }

    await connectDB();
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

    const verifiedParticipantCount = registrations.filter((r) => {
      const u = r.userId as unknown as { emailVerified?: boolean } | null;
      return Boolean(u?.emailVerified);
    }).length;

    // Registration growth grouped by month/date from real records + event baseline
    const growthMap = new Map<string, number>();
    for (const r of registrations) {
      const d = new Date(r.createdAt);
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      growthMap.set(label, (growthMap.get(label) || 0) + 1);
    }

    const perEventStats = hackathons.map((h) => {
      const hRegs = registrations.filter((r) => String(r.hackathonId) === String(h._id)).length;
      const hSubs = submissions.filter((s) => String(s.hackathonId) === String(h._id)).length;
      return {
        label: h.title.slice(0, 14),
        value: Math.max(h.registrationsCount || 0, hRegs),
        secondaryValue: hSubs,
      };
    });

    const analytics = {
      totalHackathons: hackathons.length,
      totalRegistrations: Math.max(
        registrations.length,
        hackathons.reduce((acc, h) => acc + (h.registrationsCount || 0), 0)
      ),
      trackedRegistrations: registrations.length,
      totalTeams: teams.length,
      verifiedParticipants: verifiedParticipantCount,
      submissionCount: submissions.length,
      certificatesIssued: certificates.length,
      growthSeries: Array.from(growthMap.entries())
        .slice(0, 8)
        .map(([label, value]) => ({ label, value })),
      perEventStats,
    };

    return NextResponse.json({
      hackathons,
      registrations,
      teams,
      submissions,
      sponsors,
      judges,
      certificates,
      analytics,
    });
  } catch (err) {
    console.error("Organizer GET error:", err);
    return NextResponse.json({ error: "Failed to load organizer console" }, { status: 500 });
  }
}
