import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Registration } from "@/models/Registration";
import { Notification } from "@/models/Notification";
import { EventReport } from "@/models/PlatformMeta";

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to register." }, { status: 401 });
    }

    const { slug } = await context.params;
    await connectDB();

    const hackathon = await Hackathon.findOne({ slug });
    if (!hackathon || (hackathon.status !== "approved" && hackathon.status !== "completed")) {
      return NextResponse.json({ error: "Hackathon not found." }, { status: 404 });
    }

    if (new Date(hackathon.registrationDeadline).getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Registration deadline for this hackathon has passed." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const existing = await Registration.findOne({
      hackathonId: hackathon._id,
      userId: user.id,
    });

    if (existing && existing.status !== "withdrawn") {
      return NextResponse.json(
        { error: "You are already registered for this hackathon.", registration: existing },
        { status: 409 }
      );
    }

    const registration = existing
      ? await Registration.findByIdAndUpdate(
          existing._id,
          {
            status: "confirmed",
            participationType: body.participationType === "team" ? "team" : "individual",
            trackPreference: String(body.trackPreference || ""),
            experienceLevel: String(body.experienceLevel || "Intermediate"),
            motivation: String(body.motivation || ""),
          },
          { new: true }
        )
      : await Registration.create({
          hackathonId: hackathon._id,
          userId: user.id,
          participationType: body.participationType === "team" ? "team" : "individual",
          status: "confirmed",
          trackPreference: String(body.trackPreference || ""),
          experienceLevel: String(body.experienceLevel || "Intermediate"),
          motivation: String(body.motivation || ""),
        });

    if (!existing) {
      await Hackathon.findByIdAndUpdate(hackathon._id, {
        $inc: { registrationsCount: 1 },
      });
    }

    await Notification.create({
      userId: user.id,
      hackathonId: hackathon._id,
      title: `Registered: ${hackathon.title}`,
      message: "Your registration is confirmed. You can now form or join a team from your dashboard.",
      type: "system",
      link: `/hackathons/${hackathon.slug}`,
    });

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  // Report an event
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in to submit a report." }, { status: 401 });
    }
    const { slug } = await context.params;
    const body = await req.json();
    const reason = String(body.reason || "").trim();
    const details = String(body.details || "").trim();

    if (!reason) {
      return NextResponse.json({ error: "Please provide a reason." }, { status: 400 });
    }

    await connectDB();
    const hackathon = await Hackathon.findOne({ slug });
    if (!hackathon) {
      return NextResponse.json({ error: "Hackathon not found." }, { status: 404 });
    }

    const report = await EventReport.create({
      hackathonId: hackathon._id,
      reporterId: user.id,
      reason,
      details,
    });

    return NextResponse.json({ ok: true, report }, { status: 201 });
  } catch (err) {
    console.error("Report event error:", err);
    return NextResponse.json({ error: "Failed to submit report." }, { status: 500 });
  }
}
