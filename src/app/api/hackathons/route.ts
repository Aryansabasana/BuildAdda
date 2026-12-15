import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { Hackathon } from "@/models/Hackathon";

export async function GET(req: Request) {
  try {
    await ensureSeeded();
    await connectDB();

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const mode = searchParams.get("mode") || "";
    const tech = searchParams.get("tech") || "";
    const category = searchParams.get("category") || "";
    const difficulty = searchParams.get("difficulty") || "";
    const minPrize = Number(searchParams.get("minPrize") || "0");
    const regStatus = searchParams.get("regStatus") || "";
    const dateFilter = searchParams.get("dateFilter") || "";
    const sort = searchParams.get("sort") || "upcoming";

    const query: Record<string, unknown> = {
      status: { $in: ["approved", "completed"] },
    };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: "i" } },
        { tagline: { $regex: q, $options: "i" } },
        { organizerName: { $regex: q, $options: "i" } },
        { categories: { $regex: q, $options: "i" } },
        { technologies: { $regex: q, $options: "i" } },
      ];
    }

    if (mode && mode !== "all") query.mode = mode;
    if (difficulty && difficulty !== "all") query.difficulty = difficulty;
    if (tech && tech !== "all") query.technologies = { $in: [tech] };
    if (category && category !== "all") query.categories = { $in: [category] };
    if (minPrize > 0) query.prizePoolAmount = { $gte: minPrize };

    const now = new Date();
    if (regStatus === "open") {
      query.registrationDeadline = { $gte: now };
      query.status = "approved";
    } else if (regStatus === "closing_soon") {
      const fiveDays = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
      query.registrationDeadline = { $gte: now, $lte: fiveDays };
      query.status = "approved";
    } else if (regStatus === "closed") {
      query.registrationDeadline = { $lt: now };
      query.endDate = { $gte: now };
    } else if (regStatus === "completed") {
      query.endDate = { $lt: now };
    }

    if (dateFilter === "upcoming") {
      query.startDate = { $gte: now };
    } else if (dateFilter === "this_month") {
      const thirtyDays = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      query.startDate = { $gte: now, $lte: thirtyDays };
    } else if (dateFilter === "past") {
      query.endDate = { $lt: now };
    }

    let sortObj: Record<string, 1 | -1> = { startDate: 1 };
    if (sort === "popular") sortObj = { registrationsCount: -1, viewsCount: -1 };
    else if (sort === "newest") sortObj = { createdAt: -1 };

    const hackathons = await Hackathon.find(query).sort(sortObj).lean();

    // Collect distinct filter facets from all published hackathons
    const allPublished = await Hackathon.find(
      { status: { $in: ["approved", "completed"] } },
      { technologies: 1, categories: 1 }
    ).lean();

    const techSet = new Set<string>();
    const catSet = new Set<string>();
    for (const h of allPublished) {
      for (const t of h.technologies || []) techSet.add(t);
      for (const c of h.categories || []) catSet.add(c);
    }

    return NextResponse.json({
      hackathons,
      facets: {
        technologies: Array.from(techSet).sort(),
        categories: Array.from(catSet).sort(),
      },
    });
  } catch (err) {
    console.error("GET /api/hackathons error:", err);
    return NextResponse.json({ error: "Failed to load hackathons" }, { status: 500 });
  }
}
