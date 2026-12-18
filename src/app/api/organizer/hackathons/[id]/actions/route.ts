import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Sponsor } from "@/models/Sponsor";
import { JudgeAssignment } from "@/models/JudgeAssignment";
import { Registration } from "@/models/Registration";
import { Submission } from "@/models/Submission";
import { Notification } from "@/models/Notification";
import { Certificate } from "@/models/Certificate";
import { User } from "@/models/User";
import { TeamMember } from "@/models/TeamMember";

export async function POST(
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
      return NextResponse.json({ error: "Unauthorized for this hackathon." }, { status: 403 });
    }

    const body = await req.json();
    const action = String(body.action || "");

    // 1. Add Sponsor
    if (action === "add_sponsor") {
      const sponsor = await Sponsor.create({
        hackathonId: hackathon._id,
        name: String(body.name || "").trim(),
        tier: body.tier || "Gold",
        websiteUrl: String(body.websiteUrl || ""),
        description: String(body.description || ""),
      });
      return NextResponse.json({ sponsor }, { status: 201 });
    }

    // 2. Remove Sponsor
    if (action === "remove_sponsor") {
      await Sponsor.deleteOne({ _id: body.sponsorId, hackathonId: hackathon._id });
      return NextResponse.json({ ok: true });
    }

    // 3. Assign Judge by Email
    if (action === "add_judge") {
      const email = String(body.email || "").toLowerCase().trim();
      const targetUser = await User.findOne({ email });
      if (!targetUser) {
        return NextResponse.json(
          { error: `No BuildAdda account found for ${email}.` },
          { status: 404 }
        );
      }

      const allSubmissions = await Submission.find({ hackathonId: hackathon._id }, { _id: 1 }).lean();
      const assignment = await JudgeAssignment.findOneAndUpdate(
        { hackathonId: hackathon._id, userId: targetUser._id },
        {
          title: String(body.title || targetUser.title || "Technical Judge"),
          organization: String(body.organization || targetUser.organization || ""),
          specialty: String(body.specialty || ""),
          assignedSubmissionIds: allSubmissions.map((s) => s._id),
        },
        { upsert: true, new: true }
      );

      await Notification.create({
        userId: targetUser._id,
        hackathonId: hackathon._id,
        title: `Assigned as Judge: ${hackathon.title}`,
        message: `You have been invited to evaluate submissions in the Judging Portal.`,
        type: "system",
        link: "/judge",
      });

      return NextResponse.json({ assignment }, { status: 201 });
    }

    // 4. Send Announcement to all registered participants
    if (action === "send_announcement") {
      const title = String(body.title || "").trim();
      const message = String(body.message || "").trim();
      if (!title || !message) {
        return NextResponse.json({ error: "Announcement title and message required." }, { status: 400 });
      }

      const regs = await Registration.find({
        hackathonId: hackathon._id,
        status: { $ne: "withdrawn" },
      }).lean();

      if (regs.length > 0) {
        await Notification.insertMany(
          regs.map((r) => ({
            userId: r.userId,
            hackathonId: hackathon._id,
            title: `[${hackathon.title}] ${title}`,
            message,
            type: "announcement",
            link: `/hackathons/${hackathon.slug}`,
          }))
        );
      }
      return NextResponse.json({ ok: true, recipients: regs.length });
    }

    // 5. Update Registration Status
    if (action === "update_registration_status") {
      await Registration.updateOne(
        { _id: body.registrationId, hackathonId: hackathon._id },
        { status: body.status }
      );
      return NextResponse.json({ ok: true });
    }

    // 6. Update Submission Status or Award
    if (action === "update_submission") {
      await Submission.updateOne(
        { _id: body.submissionId, hackathonId: hackathon._id },
        {
          ...(body.status ? { status: body.status } : {}),
          ...(body.awardTitle !== undefined ? { awardTitle: body.awardTitle } : {}),
          ...(body.featuredWinner !== undefined ? { featuredWinner: Boolean(body.featuredWinner) } : {}),
        }
      );
      return NextResponse.json({ ok: true });
    }

    // 7. Publish Results & Compute Rankings
    if (action === "publish_results") {
      const subs = await Submission.find({ hackathonId: hackathon._id })
        .sort({ averageScore: -1, submittedAt: 1 })
        .lean();

      const awardLabels = ["1st Place Overall", "2nd Place Overall", "3rd Place Overall"];
      for (let i = 0; i < subs.length; i++) {
        const s = subs[i];
        await Submission.updateOne(
          { _id: s._id },
          {
            rank: i + 1,
            awardTitle: s.awardTitle || (i < 3 ? awardLabels[i] : "Finalist"),
            featuredWinner: i < 3,
            status: "evaluated",
          }
        );
      }

      hackathon.resultsPublished = true;
      hackathon.status = "completed";
      await hackathon.save();

      const regs = await Registration.find({
        hackathonId: hackathon._id,
        status: { $ne: "withdrawn" },
      }).lean();

      if (regs.length > 0) {
        await Notification.insertMany(
          regs.map((r) => ({
            userId: r.userId,
            hackathonId: hackathon._id,
            title: `Results Published: ${hackathon.title}`,
            message: "Official rankings and winner announcements are now live.",
            type: "result",
            link: `/hackathons/${hackathon.slug}/results`,
          }))
        );
      }

      return NextResponse.json({ ok: true, rankedCount: subs.length });
    }

    // 8. Issue Certificates for Submissions & Participants
    if (action === "issue_certificates") {
      const subs = await Submission.find({ hackathonId: hackathon._id })
        .sort({ rank: 1, averageScore: -1 })
        .lean();

      let issuedCount = 0;

      for (const sub of subs) {
        const recipients: { userId: string; name: string }[] = [];
        if (sub.teamId) {
          const members = await TeamMember.find({ teamId: sub.teamId })
            .populate("userId", "name")
            .lean();
          for (const m of members) {
            const u = m.userId as unknown as { _id: string; name: string } | null;
            if (u) recipients.push({ userId: String(u._id), name: u.name });
          }
        } else {
          const u = await User.findById(sub.userId).lean();
          if (u) recipients.push({ userId: String(u._id), name: u.name });
        }

        const certType =
          sub.rank && sub.rank <= 3 ? "winner" : sub.rank ? "finalist" : "participant";
        const awardTitle =
          sub.awardTitle || (certType === "finalist" ? "Finalist Distinction" : "Certificate of Participation");

        for (const rec of recipients) {
          const exists = await Certificate.findOne({
            hackathonId: hackathon._id,
            userId: rec.userId,
          });
          if (!exists) {
            const codeSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
            const seq = String(Math.floor(100 + Math.random() * 899));
            const certificateId = `HKR-${new Date().getFullYear()}-${codeSuffix}-${seq}`;
            await Certificate.create({
              certificateId,
              hackathonId: hackathon._id,
              userId: rec.userId,
              teamId: sub.teamId,
              recipientName: rec.name,
              hackathonTitle: hackathon.title,
              organizerName: hackathon.organizerName,
              type: certType,
              awardTitle,
              projectName: sub.projectName,
              verified: true,
            });
            issuedCount++;
          }
        }
      }

      // Also issue participation certificates to confirmed registrants without submissions if requested
      if (body.includeAllParticipants) {
        const regs = await Registration.find({
          hackathonId: hackathon._id,
          status: { $in: ["confirmed", "registered"] },
        })
          .populate("userId", "name")
          .lean();

        for (const r of regs) {
          const u = r.userId as unknown as { _id: string; name: string } | null;
          if (!u) continue;
          const exists = await Certificate.findOne({
            hackathonId: hackathon._id,
            userId: u._id,
          });
          if (!exists) {
            const codeSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
            const seq = String(Math.floor(100 + Math.random() * 899));
            await Certificate.create({
              certificateId: `HKR-${new Date().getFullYear()}-${codeSuffix}-${seq}`,
              hackathonId: hackathon._id,
              userId: u._id,
              teamId: r.teamId,
              recipientName: u.name,
              hackathonTitle: hackathon.title,
              organizerName: hackathon.organizerName,
              type: "participant",
              awardTitle: "Certificate of Participation",
              verified: true,
            });
            issuedCount++;
          }
        }
      }

      return NextResponse.json({ ok: true, issuedCount });
    }

    return NextResponse.json({ error: "Unknown organizer action." }, { status: 400 });
  } catch (err) {
    console.error("Organizer action error:", err);
    return NextResponse.json({ error: "Organizer action failed." }, { status: 500 });
  }
}
