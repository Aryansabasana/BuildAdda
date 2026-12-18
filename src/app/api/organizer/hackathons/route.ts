import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { PlatformSetting } from "@/models/PlatformMeta";
import { slugify } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "organizer" && user.role !== "admin") {
      return NextResponse.json({ error: "Organizer permission required." }, { status: 403 });
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    const tagline = String(body.tagline || "").trim();
    const description = String(body.description || "").trim();

    if (!title || !tagline || !description) {
      return NextResponse.json(
        { error: "Title, tagline, and description are required." },
        { status: 400 }
      );
    }

    await connectDB();
    const settings = await PlatformSetting.findOne({ key: "global" }).lean();
    const requiresApproval = settings ? settings.requireHackathonApproval : true;

    let slug = slugify(title);
    const existingSlug = await Hackathon.findOne({ slug });
    if (existingSlug) {
      slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    const prizePoolAmount = Number(body.prizePoolAmount || 0);
    const prizePool = String(body.prizePool || `$${prizePoolAmount.toLocaleString()}`);

    const requestedStatus = body.status === "draft" ? "draft" : null;
    const status =
      requestedStatus ||
      (user.role === "admin" || !requiresApproval ? "approved" : "pending_approval");

    const hackathon = await Hackathon.create({
      title,
      slug,
      tagline,
      description,
      bannerUrl: String(body.bannerUrl || "/banners/systems-grid.svg"),
      organizerId: user.id,
      organizerName: String(body.organizerName || user.organization || user.name),
      status,
      mode: body.mode || "online",
      location: String(body.location || "Global / Remote"),
      difficulty: body.difficulty || "intermediate",
      categories: Array.isArray(body.categories) ? body.categories : ["AI & Agents"],
      technologies: Array.isArray(body.technologies) ? body.technologies : ["TypeScript"],
      prizePool,
      prizePoolAmount,
      registrationDeadline: new Date(body.registrationDeadline || Date.now() + 14 * 86400000),
      startDate: new Date(body.startDate || Date.now() + 16 * 86400000),
      endDate: new Date(body.endDate || Date.now() + 18 * 86400000),
      minTeamSize: Number(body.minTeamSize || 1),
      maxTeamSize: Number(body.maxTeamSize || 4),
      eligibility: String(
        body.eligibility || "Open to students, engineers, and independent builders."
      ),
      rules: Array.isArray(body.rules) ? body.rules : [],
      tracks: Array.isArray(body.tracks) ? body.tracks : [],
      schedule: Array.isArray(body.schedule) ? body.schedule : [],
      problemStatements: Array.isArray(body.problemStatements) ? body.problemStatements : [],
      judgingCriteria:
        Array.isArray(body.judgingCriteria) && body.judgingCriteria.length > 0
          ? body.judgingCriteria
          : [
              { name: "Innovation", description: "Originality of concept", weight: 25, maxScore: 10 },
              {
                name: "Technical Implementation",
                description: "Engineering execution",
                weight: 30,
                maxScore: 10,
              },
              { name: "User Experience", description: "Interface clarity", weight: 25, maxScore: 10 },
              { name: "Impact", description: "Practical value", weight: 20, maxScore: 10 },
            ],
      mentors: Array.isArray(body.mentors) ? body.mentors : [],
      faqs: Array.isArray(body.faqs) ? body.faqs : [],
    });

    return NextResponse.json({ hackathon }, { status: 201 });
  } catch (err) {
    console.error("Create hackathon error:", err);
    return NextResponse.json({ error: "Failed to create hackathon" }, { status: 500 });
  }
}
