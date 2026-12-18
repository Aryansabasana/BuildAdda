import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { User } from "@/models/User";
import { Hackathon } from "@/models/Hackathon";
import { Registration } from "@/models/Registration";
import { Submission } from "@/models/Submission";
import { Certificate } from "@/models/Certificate";
import { Notification } from "@/models/Notification";
import { Category, EventReport, PlatformSetting } from "@/models/PlatformMeta";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
    }

    await connectDB();
    const [
      users,
      hackathons,
      reports,
      categories,
      settings,
      registrationsCount,
      submissionsCount,
      certificatesCount,
    ] = await Promise.all([
      User.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean(),
      Hackathon.find().sort({ createdAt: -1 }).lean(),
      EventReport.find()
        .populate("hackathonId", "title slug organizerName")
        .populate("reporterId", "name email")
        .sort({ createdAt: -1 })
        .lean(),
      Category.find().sort({ sortOrder: 1 }).lean(),
      PlatformSetting.findOne({ key: "global" }).lean(),
      Registration.countDocuments(),
      Submission.countDocuments(),
      Certificate.countDocuments(),
    ]);

    return NextResponse.json({
      users,
      hackathons,
      reports,
      categories,
      settings,
      activity: {
        usersCount: users.length,
        organizersCount: users.filter((u) => u.role === "organizer").length,
        hackathonsCount: hackathons.length,
        pendingApprovals: hackathons.filter((h) => h.status === "pending_approval").length,
        registrationsCount,
        submissionsCount,
        certificatesCount,
        openReportsCount: reports.filter((r) => r.status === "open").length,
      },
    });
  } catch (err) {
    console.error("Admin GET error:", err);
    return NextResponse.json({ error: "Failed to load admin console" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
    }

    await connectDB();
    const body = await req.json();
    const action = String(body.action || "");

    if (action === "approve_hackathon" || action === "reject_hackathon") {
      const nextStatus = action === "approve_hackathon" ? "approved" : "rejected";
      const hack = await Hackathon.findByIdAndUpdate(
        body.hackathonId,
        { status: nextStatus },
        { new: true }
      );
      if (hack) {
        await Notification.create({
          userId: hack.organizerId,
          hackathonId: hack._id,
          title: `Hackathon ${nextStatus === "approved" ? "Approved" : "Rejected"}: ${hack.title}`,
          message:
            nextStatus === "approved"
              ? "Your hackathon is now live in the public directory."
              : "Your hackathon submission requires revisions before listing.",
          type: "system",
          link: `/hackathons/${hack.slug}`,
        });
      }
      return NextResponse.json({ ok: true, hackathon: hack });
    }

    if (action === "toggle_featured") {
      const hack = await Hackathon.findById(body.hackathonId);
      if (hack) {
        hack.featured = !hack.featured;
        await hack.save();
      }
      return NextResponse.json({ ok: true, hackathon: hack });
    }

    if (action === "update_user") {
      const update: Record<string, unknown> = {};
      if (body.role) update.role = body.role;
      if (body.status) update.status = body.status;
      if (String(body.userId) === user.id && body.status === "suspended") {
        return NextResponse.json({ error: "Cannot suspend your own admin account." }, { status: 400 });
      }
      await User.findByIdAndUpdate(body.userId, update);
      return NextResponse.json({ ok: true });
    }

    if (action === "resolve_report") {
      await EventReport.findByIdAndUpdate(body.reportId, {
        status: body.status === "dismissed" ? "dismissed" : "resolved",
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "add_category") {
      const name = String(body.name || "").trim();
      const description = String(body.description || "").trim();
      if (!name) {
        return NextResponse.json({ error: "Category name required." }, { status: 400 });
      }
      const cat = await Category.create({
        name,
        slug: slugify(name),
        description,
        featured: true,
        sortOrder: (await Category.countDocuments()) + 1,
      });
      return NextResponse.json({ category: cat }, { status: 201 });
    }

    if (action === "delete_category") {
      await Category.findByIdAndDelete(body.categoryId);
      return NextResponse.json({ ok: true });
    }

    if (action === "update_settings") {
      const settings = await PlatformSetting.findOneAndUpdate(
        { key: "global" },
        {
          platformName: body.platformName,
          tagline: body.tagline,
          requireHackathonApproval: Boolean(body.requireHackathonApproval),
          allowPublicRegistration: Boolean(body.allowPublicRegistration),
          maintenanceMode: Boolean(body.maintenanceMode),
          supportEmail: body.supportEmail,
        },
        { upsert: true, new: true }
      );
      return NextResponse.json({ settings });
    }

    return NextResponse.json({ error: "Unknown admin action." }, { status: 400 });
  } catch (err) {
    console.error("Admin PATCH error:", err);
    return NextResponse.json({ error: "Admin operation failed." }, { status: 500 });
  }
}
