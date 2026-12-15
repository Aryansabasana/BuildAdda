import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Registration } from "@/models/Registration";
import { Team } from "@/models/Team";
import { TeamMember } from "@/models/TeamMember";
import { Notification } from "@/models/Notification";
import { generateInviteCode } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const hackathonId = String(body.hackathonId || "").trim();
    const name = String(body.name || "").trim();
    const track = String(body.track || "").trim();
    const contributionRole = String(body.contributionRole || "Team Lead").trim();

    if (!hackathonId || name.length < 2) {
      return NextResponse.json(
        { error: "Hackathon and a unique team name (min 2 chars) are required." },
        { status: 400 }
      );
    }

    await connectDB();
    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) {
      return NextResponse.json({ error: "Hackathon not found." }, { status: 404 });
    }

    const existingMember = await TeamMember.findOne({ hackathonId, userId: user.id });
    if (existingMember) {
      return NextResponse.json(
        { error: "You are already part of a team for this hackathon." },
        { status: 409 }
      );
    }

    const existingName = await Team.findOne({
      hackathonId,
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });
    if (existingName) {
      return NextResponse.json(
        { error: "A team with this name already exists in this hackathon." },
        { status: 409 }
      );
    }

    let inviteCode = generateInviteCode();
    while (await Team.findOne({ inviteCode })) {
      inviteCode = generateInviteCode();
    }

    const team = await Team.create({
      hackathonId,
      name,
      inviteCode,
      leaderId: user.id,
      maxSize: hackathon.maxTeamSize || 4,
      track,
      lookingForMembers: Boolean(body.lookingForMembers),
    });

    await TeamMember.create({
      teamId: team._id,
      hackathonId,
      userId: user.id,
      role: "leader",
      contributionRole,
    });

    // Ensure registration exists & link team
    const reg = await Registration.findOne({ hackathonId, userId: user.id });
    if (reg) {
      reg.teamId = team._id;
      reg.participationType = "team";
      await reg.save();
    } else {
      await Registration.create({
        hackathonId,
        userId: user.id,
        teamId: team._id,
        participationType: "team",
        status: "confirmed",
        trackPreference: track,
      });
      await Hackathon.findByIdAndUpdate(hackathonId, { $inc: { registrationsCount: 1 } });
    }

    await Notification.create({
      userId: user.id,
      hackathonId,
      title: `Team Created: ${team.name}`,
      message: `Share invite code ${team.inviteCode} with teammates (max ${team.maxSize} members).`,
      type: "team",
      link: "/dashboard",
    });

    return NextResponse.json({ team }, { status: 201 });
  } catch (err) {
    console.error("Create team error:", err);
    return NextResponse.json({ error: "Failed to create team." }, { status: 500 });
  }
}
