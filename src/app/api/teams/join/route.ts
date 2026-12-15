import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Team } from "@/models/Team";
import { TeamMember } from "@/models/TeamMember";
import { Registration } from "@/models/Registration";
import { Notification } from "@/models/Notification";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const inviteCode = String(body.inviteCode || "").trim().toUpperCase();
    const contributionRole = String(body.contributionRole || "Builder").trim();

    if (!inviteCode) {
      return NextResponse.json({ error: "Invitation code is required." }, { status: 400 });
    }

    await connectDB();
    const team = await Team.findOne({ inviteCode });
    if (!team) {
      return NextResponse.json({ error: "Invalid invitation code." }, { status: 404 });
    }

    const hackathon = await Hackathon.findById(team.hackathonId);
    if (!hackathon) {
      return NextResponse.json({ error: "Associated hackathon not found." }, { status: 404 });
    }

    const alreadyMember = await TeamMember.findOne({
      hackathonId: team.hackathonId,
      userId: user.id,
    });
    if (alreadyMember) {
      return NextResponse.json(
        { error: "You are already on a team for this hackathon." },
        { status: 409 }
      );
    }

    const currentCount = await TeamMember.countDocuments({ teamId: team._id });
    const maxLimit = Math.min(team.maxSize, hackathon.maxTeamSize || team.maxSize);
    if (currentCount >= maxLimit) {
      return NextResponse.json(
        { error: `Team "${team.name}" is already at capacity (${maxLimit} members max).` },
        { status: 400 }
      );
    }

    await TeamMember.create({
      teamId: team._id,
      hackathonId: team.hackathonId,
      userId: user.id,
      role: "member",
      contributionRole,
    });

    const reg = await Registration.findOne({
      hackathonId: team.hackathonId,
      userId: user.id,
    });
    if (reg) {
      reg.teamId = team._id;
      reg.participationType = "team";
      reg.status = "confirmed";
      await reg.save();
    } else {
      await Registration.create({
        hackathonId: team.hackathonId,
        userId: user.id,
        teamId: team._id,
        participationType: "team",
        status: "confirmed",
        trackPreference: team.track,
      });
      await Hackathon.findByIdAndUpdate(team.hackathonId, { $inc: { registrationsCount: 1 } });
    }

    await Notification.create({
      userId: team.leaderId,
      hackathonId: team.hackathonId,
      title: `New Member Joined ${team.name}`,
      message: `${user.name} joined your team using invite code ${team.inviteCode}.`,
      type: "team",
      link: "/dashboard",
    });

    return NextResponse.json({ ok: true, team });
  } catch (err) {
    console.error("Join team error:", err);
    return NextResponse.json({ error: "Could not join team." }, { status: 500 });
  }
}
