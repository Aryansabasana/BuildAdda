import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Submission } from "@/models/Submission";
import { JudgeAssignment } from "@/models/JudgeAssignment";
import { Evaluation } from "@/models/Evaluation";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role === "participant") {
      return NextResponse.json({ error: "Judge permission required." }, { status: 403 });
    }

    const body = await req.json();
    const submissionId = String(body.submissionId || "");
    const feedback = String(body.feedback || "").trim();
    const recommendation = body.recommendation || "solid";
    const incomingScores: Array<{
      criterionName: string;
      score: number;
      maxScore: number;
      weight: number;
    }> = Array.isArray(body.scores) ? body.scores : [];

    if (!submissionId || !feedback || incomingScores.length === 0) {
      return NextResponse.json(
        { error: "Submission, rubric scores, and written feedback are required." },
        { status: 400 }
      );
    }

    await connectDB();
    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return NextResponse.json({ error: "Submission not found." }, { status: 404 });
    }

    const hackathon = await Hackathon.findById(submission.hackathonId);
    if (!hackathon) {
      return NextResponse.json({ error: "Hackathon not found." }, { status: 404 });
    }

    const isAssigned = await JudgeAssignment.findOne({
      hackathonId: hackathon._id,
      userId: user.id,
    });

    const isOrganizerOrAdmin =
      user.role === "admin" || String(hackathon.organizerId) === user.id;

    if (!isAssigned && !isOrganizerOrAdmin) {
      return NextResponse.json(
        { error: "You are not assigned as a judge for this hackathon." },
        { status: 403 }
      );
    }

    // Clamp & compute weighted score cleanly on server (never trust client total)
    let weightedSum = 0;
    let totalWeight = 0;
    const sanitizedScores = incomingScores.map((s) => {
      const max = Math.max(1, Number(s.maxScore || 10));
      const weight = Math.max(1, Number(s.weight || 20));
      const clampedScore = Math.min(max, Math.max(0, Number(s.score || 0)));
      weightedSum += (clampedScore / max) * weight;
      totalWeight += weight;
      return {
        criterionName: String(s.criterionName),
        score: clampedScore,
        maxScore: max,
        weight,
      };
    });

    const totalWeightedScore =
      totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 1000) / 10 : 0;

    const evaluation = await Evaluation.findOneAndUpdate(
      { submissionId: submission._id, judgeId: user.id },
      {
        hackathonId: hackathon._id,
        submissionId: submission._id,
        judgeId: user.id,
        scores: sanitizedScores,
        totalWeightedScore,
        feedback,
        recommendation,
      },
      { upsert: true, new: true }
    );

    // Recompute average score for this submission across all judge evaluations
    const allEvals = await Evaluation.find({ submissionId: submission._id }).lean();
    const avg =
      allEvals.length > 0
        ? Math.round(
            (allEvals.reduce((acc, ev) => acc + ev.totalWeightedScore, 0) / allEvals.length) * 10
          ) / 10
        : totalWeightedScore;

    submission.averageScore = avg;
    submission.status = "evaluated";
    await submission.save();

    return NextResponse.json({
      evaluation,
      averageScore: submission.averageScore,
    });
  } catch (err) {
    console.error("Judge evaluation error:", err);
    return NextResponse.json({ error: "Failed to record evaluation." }, { status: 500 });
  }
}
