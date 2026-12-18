import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Team } from "@/models/Team";
import { TeamMember } from "@/models/TeamMember";
import { Registration } from "@/models/Registration";
import { User } from "@/models/User";
import { Notification } from "@/models/Notification";
import { generateInviteCode } from "@/lib/utils";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const action = String(body.action || "");

    await connectDB();
    const team = await Team.findById(id);
    if (!team) {
      return NextResponse.json({ error: "Team not found." }, { status: 404 });
    }

    const isLeader = String(team.leaderId) === user.id || user.role === "admin";

    if (action === "regenerate_code") {
      if (!isLeader) {
        return NextResponse.json({ error: "Only the team leader can regenerate invite codes." }, { status: 403 });
      }
      let nextCode = generateInviteCode();
      while (await Team.findOne({ inviteCode: nextCode })) {
        nextCode = generateInviteCode();
      }
      team.inviteCode = nextCode;
      await team.save();
      return NextResponse.json({ team });
    }

    if (action === "invite_email") {
      if (!isLeader) {
        return NextResponse.json({ error: "Only the team leader can send invitations." }, { status: 403 });
      }
      const targetEmail = String(body.email || "").toLowerCase().trim();
      const targetUser = await User.findOne({ email: targetEmail });
      if (!targetUser) {
        return NextResponse.json(
          { error: `No registered BuildAdda user found with email ${targetEmail}. Share invite code ${team.inviteCode} directly.` },
          { status: 404 }
        );
      }

      await Notification.create({
        userId: targetUser._id,
        hackathonId: team.hackathonId,
        title: `Team Invitation: ${team.name}`,
        message: `${user.name} invited you to join "${team.name}". Use code ${team.inviteCode} in your dashboard.`,
        type: "team",
        link: "/dashboard",
      });

      return NextResponse.json({ ok: true, message: `Invitation sent to ${targetUser.name}.` });
    }

    if (action === "remove_member") {
      const targetUserId = String(body.memberUserId || "");
      const selfLeaving = targetUserId === user.id;

      if (!isLeader && !selfLeaving) {
        return NextResponse.json({ error: "Unauthorized to remove this member." }, { status: 403 });
      }
      if (targetUserId === String(team.leaderId)) {
        return NextResponse.json(
          { error: "Assign another team leader before removing the current leader." },
          { status: 400 }
        );
      }

      await TeamMember.deleteOne({ teamId: team._id, userId: targetUserId });
      await Registration.updateOne(
        { hackathonId: team.hackathonId, userId: targetUserId },
        { $unset: { teamId: "" }, participationType: "individual" }
      );

      return NextResponse.json({ ok: true });
    }

    if (action === "assign_leader") {
      if (!isLeader) {
        return NextResponse.json({ error: "Only the team leader can transfer leadership." }, { status: 403 });
      }
      const newLeaderId = String(body.memberUserId || "");
      const memberRecord = await TeamMember.findOne({ teamId: team._id, userId: newLeaderId });
      if (!memberRecord) {
        return NextResponse.json({ error: "Target user is not a member of this team." }, { status: 404 });
      }

      await TeamMember.updateMany({ teamId: team._id }, { role: "member" });
      memberRecord.role = "leader";
      await memberRecord.save();

      team.leaderId = memberRecord.userId;
      await team.save();

      await Notification.create({
        userId: memberRecord.userId,
        hackathonId: team.hackathonId,
        title: `Team Leadership Assigned: ${team.name}`,
        message: `You are now the team leader of ${team.name}.`,
        type: "team",
        link: "/dashboard",
      });

      return NextResponse.json({ ok: true, team });
    }

    return NextResponse.json({ error: "Unknown team action." }, { status: 400 });
  } catch (err) {
    console.error("Team PATCH error:", err);
    return NextResponse.json({ error: "Failed to update team." }, { status: 500 });
  }
}
