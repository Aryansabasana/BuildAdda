import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "organizer" && user.role !== "admin") {
      return NextResponse.json({ error: "Organizer access required." }, { status: 403 });
    }

    const { id } = await context.params;
    await connectDB();

    const hackathon = await Hackathon.findById(id);
    if (!hackathon) {
      return NextResponse.json({ error: "Hackathon not found." }, { status: 404 });
    }

    if (user.role !== "admin" && String(hackathon.organizerId) !== user.id) {
      return NextResponse.json({ error: "You do not own this hackathon." }, { status: 403 });
    }

    const body = await req.json();
    const allowedFields = [
      "title",
      "tagline",
      "description",
      "bannerUrl",
      "organizerName",
      "mode",
      "location",
      "difficulty",
      "categories",
      "technologies",
      "prizePool",
      "prizePoolAmount",
      "registrationDeadline",
      "startDate",
      "endDate",
      "minTeamSize",
      "maxTeamSize",
      "eligibility",
      "rules",
      "tracks",
      "schedule",
      "problemStatements",
      "judgingCriteria",
      "mentors",
      "faqs",
    ];

    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        (hackathon as unknown as Record<string, unknown>)[key] = body[key];
      }
    }

    await hackathon.save();
    return NextResponse.json({ hackathon });
  } catch (err) {
    console.error("Update hackathon error:", err);
    return NextResponse.json({ error: "Failed to update hackathon" }, { status: 500 });
  }
}
