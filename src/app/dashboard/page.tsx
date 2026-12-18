import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ParticipantDashboardClient } from "@/components/dashboard/ParticipantDashboardClient";
import { getCurrentUser, getRoleHomePath } from "@/lib/auth";
import { Registration } from "@/models/Registration";
import { Team } from "@/models/Team";
import { TeamMember } from "@/models/TeamMember";
import { Submission } from "@/models/Submission";
import { Certificate } from "@/models/Certificate";
import { Notification } from "@/models/Notification";
import "@/models/Hackathon";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "participant") {
    redirect(getRoleHomePath(user.role));
  }

  const [registrations, memberships, certificates, notifications] = await Promise.all([
    Registration.find({ userId: user.id, status: { $ne: "withdrawn" } })
      .populate(
        "hackathonId",
        "title slug organizerName registrationDeadline startDate endDate mode prizePool minTeamSize maxTeamSize tracks problemStatements status"
      )
      .sort({ createdAt: -1 })
      .lean(),
    TeamMember.find({ userId: user.id }).lean(),
    Certificate.find({ userId: user.id }).sort({ issuedAt: -1 }).lean(),
    Notification.find({ userId: user.id }).sort({ createdAt: -1 }).limit(30).lean(),
  ]);

  const teamIds = memberships.map((m) => m.teamId);
  const teamsRaw = teamIds.length
    ? await Team.find({ _id: { $in: teamIds } })
        .populate("hackathonId", "title slug minTeamSize maxTeamSize")
        .lean()
    : [];

  const allMembers = teamIds.length
    ? await TeamMember.find({ teamId: { $in: teamIds } })
        .populate("userId", "name email title")
        .lean()
    : [];

  const teams = teamsRaw.map((t) => ({
    ...t,
    members: allMembers.filter((m) => String(m.teamId) === String(t._id)),
  }));

  const submissionQuery = teamIds.length
    ? { $or: [{ userId: user.id }, { teamId: { $in: teamIds } }] }
    : { userId: user.id };

  const submissions = await Submission.find(submissionQuery)
    .populate("hackathonId", "title slug resultsPublished")
    .populate("teamId", "name")
    .sort({ updatedAt: -1 })
    .lean();

  const serialized = JSON.parse(
    JSON.stringify({
      user,
      registrations,
      teams,
      submissions,
      certificates,
      notifications,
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
        <ParticipantDashboardClient initialData={serialized} />
      </main>
      <Footer />
    </div>
  );
}
