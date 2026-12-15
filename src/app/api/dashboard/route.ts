import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Registration } from "@/models/Registration";
import { Team } from "@/models/Team";
import { TeamMember } from "@/models/TeamMember";
import { Submission } from "@/models/Submission";
import { Certificate } from "@/models/Certificate";
import { Notification } from "@/models/Notification";
import "@/models/Hackathon";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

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
          .populate("hackathonId", "title slug minTeamSize maxTeamSize startDate endDate")
          .lean()
      : [];

    const allTeamMembers = teamIds.length
      ? await TeamMember.find({ teamId: { $in: teamIds } })
          .populate("userId", "name email title skills")
          .lean()
      : [];

    const teams = teamsRaw.map((t) => ({
      ...t,
      members: allTeamMembers.filter((m) => String(m.teamId) === String(t._id)),
    }));

    const submissionQuery = teamIds.length
      ? { $or: [{ userId: user.id }, { teamId: { $in: teamIds } }] }
      : { userId: user.id };

    const submissions = await Submission.find(submissionQuery)
      .populate("hackathonId", "title slug endDate resultsPublished")
      .populate("teamId", "name inviteCode")
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json({
      user,
      registrations,
      teams,
      submissions,
      certificates,
      notifications,
    });
  } catch (err) {
    console.error("Dashboard GET error:", err);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
