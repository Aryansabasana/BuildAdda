import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Submission } from "@/models/Submission";
import { TeamMember } from "@/models/TeamMember";
import { Hackathon } from "@/models/Hackathon";
import { Notification } from "@/models/Notification";

const submissionSchema = z.object({
  hackathonId: z.string().min(1),
  teamId: z.string().optional(),
  projectName: z.string().min(2, "Project name is required"),
  tagline: z.string().max(180).optional(),
  description: z.string().min(10, "Provide a clear project description"),
  problemStatementCode: z.string().optional(),
  track: z.string().optional(),
  githubUrl: z.string().url("Valid GitHub repository URL is required"),
  liveUrl: z.string().optional(),
  demoVideoUrl: z.string().optional(),
  presentationUrl: z.string().optional(),
  technologies: z.array(z.string()).default([]),
  memberContributions: z
    .array(
      z.object({
        memberName: z.string(),
        role: z.string().default(""),
        contribution: z.string().default(""),
      })
    )
    .default([]),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = submissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid submission fields" },
        { status: 400 }
      );
    }

    await connectDB();
    const data = parsed.data;
    const hackathon = await Hackathon.findById(data.hackathonId);
    if (!hackathon) {
      return NextResponse.json({ error: "Hackathon not found" }, { status: 404 });
    }

    let resolvedTeamId = data.teamId;
    if (!resolvedTeamId) {
      const membership = await TeamMember.findOne({
        hackathonId: data.hackathonId,
        userId: user.id,
      });
      if (membership) resolvedTeamId = String(membership.teamId);
    }

    // Check if an existing submission exists for this team or user in this hackathon
    const existing = resolvedTeamId
      ? await Submission.findOne({ hackathonId: data.hackathonId, teamId: resolvedTeamId })
      : await Submission.findOne({ hackathonId: data.hackathonId, userId: user.id });

    if (existing) {
      const updated = await Submission.findByIdAndUpdate(
        existing._id,
        {
          ...data,
          teamId: resolvedTeamId || undefined,
          status: existing.status === "evaluated" ? "evaluated" : "submitted",
          submittedAt: new Date(),
        },
        { new: true }
      );
      return NextResponse.json({ submission: updated });
    }

    const submission = await Submission.create({
      ...data,
      teamId: resolvedTeamId || undefined,
      userId: user.id,
      status: "submitted",
      submittedAt: new Date(),
    });

    await Notification.create({
      userId: user.id,
      hackathonId: hackathon._id,
      title: `Project Submitted: ${submission.projectName}`,
      message: `Your project for ${hackathon.title} has been recorded and queued for review.`,
      type: "submission",
      link: "/dashboard",
    });

    return NextResponse.json({ submission }, { status: 201 });
  } catch (err) {
    console.error("Submission POST error:", err);
    return NextResponse.json({ error: "Failed to save submission" }, { status: 500 });
  }
}
