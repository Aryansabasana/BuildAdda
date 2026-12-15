"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusTag } from "@/components/ui/StatusTag";
import { EmptyState } from "@/components/ui/EmptyState";

interface Criterion {
  name: string;
  description: string;
  weight: number;
  maxScore: number;
}

interface JudgeSubmission {
  _id: string;
  projectName: string;
  tagline: string;
  description: string;
  track: string;
  problemStatementCode: string;
  githubUrl: string;
  liveUrl: string;
  demoVideoUrl: string;
  presentationUrl: string;
  technologies: string[];
  status: string;
  averageScore: number;
  teamId?: { name: string } | null;
  userId?: { name: string } | null;
  hackathonId: {
    _id: string;
    title: string;
    slug: string;
    judgingCriteria: Criterion[];
  };
  existingEvaluation?: {
    scores: { criterionName: string; score: number; maxScore: number; weight: number }[];
    totalWeightedScore: number;
    feedback: string;
    recommendation: "strong_winner" | "finalist" | "solid" | "needs_work";
  } | null;
}

const DEFAULT_CRITERIA: Criterion[] = [
  { name: "Innovation", description: "Originality and creative depth", weight: 20, maxScore: 10 },
  {
    name: "Technical Implementation",
    description: "Architecture and engineering execution",
    weight: 25,
    maxScore: 10,
  },
  { name: "Problem Solving", description: "Clarity of solution to prompt", weight: 15, maxScore: 10 },
  { name: "User Experience", description: "Usability and visual craft", weight: 15, maxScore: 10 },
  { name: "Impact", description: "Real-world utility", weight: 15, maxScore: 10 },
  { name: "Presentation", description: "Documentation and demo clarity", weight: 10, maxScore: 10 },
];

export function JudgePortalClient({
  submissions: initialSubs,
}: {
  submissions: JudgeSubmission[];
}) {
  const router = useRouter();
  const [submissions, setSubmissions] = useState(initialSubs);
  const [activeId, setActiveId] = useState(initialSubs[0]?._id || "");

  const activeSub = submissions.find((s) => s._id === activeId) || submissions[0] || null;

  const activeCriteria: Criterion[] =
    activeSub?.hackathonId?.judgingCriteria && activeSub.hackathonId.judgingCriteria.length > 0
      ? activeSub.hackathonId.judgingCriteria
      : DEFAULT_CRITERIA;

  const [scoreMap, setScoreMap] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    if (activeSub?.existingEvaluation) {
      for (const s of activeSub.existingEvaluation.scores) {
        map[s.criterionName] = s.score;
      }
    }
    return map;
  });
  const [feedback, setFeedback] = useState(activeSub?.existingEvaluation?.feedback || "");
  const [recommendation, setRecommendation] = useState<
    "strong_winner" | "finalist" | "solid" | "needs_work"
  >(activeSub?.existingEvaluation?.recommendation || "solid");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  function selectSubmission(sub: JudgeSubmission) {
    setActiveId(sub._id);
    setNotice("");
    const map: Record<string, number> = {};
    if (sub.existingEvaluation) {
      for (const s of sub.existingEvaluation.scores) {
        map[s.criterionName] = s.score;
      }
      setFeedback(sub.existingEvaluation.feedback);
      setRecommendation(sub.existingEvaluation.recommendation);
    } else {
      setFeedback("");
      setRecommendation("solid");
    }
    setScoreMap(map);
  }

  let weightedSum = 0;
  let totalWeight = 0;
  for (const c of activeCriteria) {
    const val = scoreMap[c.name] ?? 7;
    weightedSum += (val / (c.maxScore || 10)) * c.weight;
    totalWeight += c.weight;
  }
  const previewTotal = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 1000) / 10 : 0;

  async function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSub) return;
    setSaving(true);
    setNotice("");

    const scores = activeCriteria.map((c) => ({
      criterionName: c.name,
      score: scoreMap[c.name] ?? 7,
      maxScore: c.maxScore || 10,
      weight: c.weight,
    }));

    const res = await fetch("/api/judge/evaluate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionId: activeSub._id,
        scores,
        feedback,
        recommendation,
      }),
    });
    const json = await res.json();
    setSaving(false);

    if (!res.ok) {
      setNotice(json.error || "Failed to save evaluation.");
      return;
    }

    setSubmissions((prev) =>
      prev.map((item) =>
        item._id === activeSub._id
          ? {
              ...item,
              status: "evaluated",
              averageScore: json.averageScore,
              existingEvaluation: json.evaluation,
            }
          : item
      )
    );
    setNotice(`Evaluation saved (${json.evaluation.totalWeightedScore}/100).`);
    router.refresh();
  }

  return (
    <div className="max-w-[1320px] mx-auto w-full px-5 md:px-10 py-10 md:py-14">
      <div className="pb-8 border-b border-[#232734] mb-8">
        <p className="editorial-label text-[#38BDF8] mb-2">Judging Arena</p>
        <h1 className="arena-display text-[42px] md:text-[54px] text-[#F8FAFC]">
          Evaluate <span className="text-[#C8FF00]">submissions.</span>
        </h1>
        <p className="text-[14px] text-[#B4BCCB] mt-1">
          Inspect project repositories, test live deployments, and score against calibrated event
          rubrics.
        </p>
      </div>

      {submissions.length === 0 || !activeSub ? (
        <EmptyState
          title="No submissions assigned to you"
          description="When an organizer assigns you as a judge for a hackathon, assigned projects will appear here."
          actionLabel="Browse Arenas"
          actionHref="/hackathons"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
            <div className="px-4 py-3 bg-[#141720] editorial-label text-[#FF5500]">
              Evaluation Queue ({submissions.length})
            </div>
            {submissions.map((sub) => {
              const active = sub._id === activeSub._id;
              return (
                <button
                  key={sub._id}
                  type="button"
                  onClick={() => selectSubmission(sub)}
                  className={`w-full p-4 text-left transition-colors cursor-pointer ${
                    active ? "bg-[#C8FF00] text-[#07070A]" : "hover:bg-[#141720] text-[#F8FAFC]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`font-mono text-[10px] uppercase ${
                        active ? "text-[#07070A]/80" : "text-[#38BDF8]"
                      }`}
                    >
                      {sub.hackathonId?.title}
                    </span>
                    {sub.existingEvaluation && (
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold ${
                          active ? "text-[#07070A]" : "text-[#C8FF00]"
                        }`}
                      >
                        <Check className="w-3 h-3" /> {sub.existingEvaluation.totalWeightedScore}
                      </span>
                    )}
                  </div>
                  <div className="text-[15px] font-semibold">{sub.projectName}</div>
                  <div
                    className={`text-[12px] mt-0.5 ${
                      active ? "text-[#07070A]/80" : "text-[#7C8598]"
                    }`}
                  >
                    {sub.teamId?.name ? `Squad ${sub.teamId.name}` : sub.userId?.name}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="border border-[#232734] bg-[#0D0F14] p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232734] pb-4 mb-5">
                <div>
                  <p className="editorial-label text-[#38BDF8]">{activeSub.hackathonId?.title}</p>
                  <h2 className="arena-display text-[38px] text-[#F8FAFC] mt-1">
                    {activeSub.projectName}
                  </h2>
                  <p className="text-[14px] text-[#B4BCCB] mt-1">{activeSub.tagline}</p>
                </div>
                <StatusTag tone={activeSub.existingEvaluation ? "success" : "accent"}>
                  {activeSub.existingEvaluation ? "Scored by You" : "Pending Review"}
                </StatusTag>
              </div>

              <p className="text-[14px] leading-relaxed text-[#B4BCCB] mb-5">
                {activeSub.description}
              </p>

              <div className="flex flex-wrap gap-2 mb-5">
                {(activeSub.technologies || []).map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 font-mono text-[11px] bg-[#141720] border border-[#232734] text-[#F8FAFC]"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t border-[#232734]">
                <a
                  href={activeSub.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#C8FF00] text-[#C8FF00] font-mono text-[11px] uppercase hover:bg-[#C8FF00] hover:text-[#07070A] transition-colors"
                >
                  GitHub Repository <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {activeSub.liveUrl && (
                  <a
                    href={activeSub.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#363C50] text-[#F8FAFC] font-mono text-[11px] uppercase hover:border-[#38BDF8]"
                  >
                    Live Deployment <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {activeSub.demoVideoUrl && (
                  <a
                    href={activeSub.demoVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#363C50] text-[#F8FAFC] font-mono text-[11px] uppercase hover:border-[#38BDF8]"
                  >
                    Demo Video <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {activeSub.presentationUrl && (
                  <a
                    href={activeSub.presentationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#363C50] text-[#F8FAFC] font-mono text-[11px] uppercase hover:border-[#38BDF8]"
                  >
                    Presentation PDF <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <form
              onSubmit={handleEvaluate}
              className="border border-[#232734] bg-[#0D0F14] p-6 md:p-8 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-[#232734] pb-4">
                <div>
                  <p className="editorial-label text-[#FF5500]">Confidential Scoring Rubric</p>
                  <h3 className="arena-display text-[30px] text-[#F8FAFC] mt-1">
                    Submit <span className="text-[#C8FF00]">evaluation.</span>
                  </h3>
                </div>
                <div className="text-right">
                  <p className="editorial-label">Weighted Total</p>
                  <p className="arena-display text-[36px] text-[#C8FF00] tabular-num">
                    {previewTotal.toFixed(1)}
                    <span className="text-[14px] text-[#7C8598]"> / 100</span>
                  </p>
                </div>
              </div>

              {notice && (
                <div className="border border-[#C8FF00]/50 bg-[#C8FF00]/10 px-4 py-3 text-[13px] text-[#F8FAFC]">
                  {notice}
                </div>
              )}

              <div className="space-y-4">
                {activeCriteria.map((c) => {
                  const val = scoreMap[c.name] ?? 7;
                  return (
                    <div key={c.name} className="bg-[#07070A] border border-[#232734] p-4">
                      <div className="flex items-center justify-between gap-4 mb-2">
                        <div>
                          <span className="text-[14px] font-semibold text-[#F8FAFC]">{c.name}</span>
                          <span className="ml-2 font-mono text-[11px] text-[#38BDF8]">
                            ({c.weight}% weight)
                          </span>
                          <p className="text-[12px] text-[#7C8598]">{c.description}</p>
                        </div>
                        <span className="font-mono text-[16px] font-bold text-[#C8FF00] tabular-num">
                          {val} / {c.maxScore || 10}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={c.maxScore || 10}
                        step={0.5}
                        value={val}
                        onChange={(e) =>
                          setScoreMap((prev) => ({
                            ...prev,
                            [c.name]: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-[#C8FF00] cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>

              <div>
                <label className="editorial-label block mb-2">Recommendation Tier</label>
                <select
                  value={recommendation}
                  onChange={(e) =>
                    setRecommendation(
                      e.target.value as "strong_winner" | "finalist" | "solid" | "needs_work"
                    )
                  }
                  className="w-full border border-[#232734] bg-[#07070A] px-3 py-2.5 text-[13px] text-[#F8FAFC]"
                >
                  <option value="strong_winner">Strong Winner Candidate</option>
                  <option value="finalist">Finalist Contender</option>
                  <option value="solid">Solid Execution</option>
                  <option value="needs_work">Needs Further Iteration</option>
                </select>
              </div>

              <div>
                <label className="editorial-label block mb-2">Constructive Judge Feedback *</label>
                <textarea
                  rows={4}
                  required
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Provide specific technical and product feedback..."
                  className="w-full border border-[#232734] bg-[#07070A] px-3 py-2.5 text-[13px] text-[#F8FAFC]"
                />
              </div>

              <Button type="submit" disabled={saving} variant="primary" size="lg">
                {saving ? "Recording Evaluation..." : "Save Confidential Score"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
