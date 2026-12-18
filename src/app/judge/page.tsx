import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { JudgePortalClient } from "@/components/judge/JudgePortalClient";
import { connectDB } from "@/lib/db";
import { getCurrentUser, getRoleHomePath } from "@/lib/auth";
import { JudgeAssignment } from "@/models/JudgeAssignment";
import { Hackathon } from "@/models/Hackathon";
import { Submission } from "@/models/Submission";
import { Evaluation } from "@/models/Evaluation";
import "@/models/Team";
import "@/models/User";

export const dynamic = "force-dynamic";

export default async function JudgePage() {
  await connectDB();
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (user.role !== "judge" && user.role !== "organizer" && user.role !== "admin") {
    redirect(getRoleHomePath(user.role));
  }

  const assignments = await JudgeAssignment.find({ userId: user.id }).lean();
  const assignedHackIds = assignments.map((a) => String(a.hackathonId));

  let extraHackIds: string[] = [];
  if (user.role === "organizer") {
    const owned = await Hackathon.find({ organizerId: user.id }, { _id: 1 }).lean();
    extraHackIds = owned.map((h) => String(h._id));
  } else if (user.role === "admin") {
    const all = await Hackathon.find({}, { _id: 1 }).lean();
    extraHackIds = all.map((h) => String(h._id));
  }

  const allHackIds = Array.from(new Set([...assignedHackIds, ...extraHackIds]));
  const submissions =
    allHackIds.length > 0
      ? await Submission.find({ hackathonId: { $in: allHackIds } })
          .populate("hackathonId", "title slug judgingCriteria")
          .populate("teamId", "name")
          .populate("userId", "name")
          .sort({ createdAt: -1 })
          .lean()
      : [];

  const myEvaluations = await Evaluation.find({ judgeId: user.id }).lean();
  const evalMap = new Map(myEvaluations.map((ev) => [String(ev.submissionId), ev]));

  const enriched = submissions.map((s) => ({
    ...s,
    existingEvaluation: evalMap.get(String(s._id)) || null,
  }));

  const serialized = JSON.parse(JSON.stringify(enriched));

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar
        initialUser={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          emailVerified: user.emailVerified,
        }}
      />
      <main className="flex-1">
        <JudgePortalClient submissions={serialized} />
      </main>
      <Footer />
    </div>
  );
}
