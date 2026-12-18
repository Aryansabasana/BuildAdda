"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Flag, ArrowUpRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface RegisterPanelProps {
  slug: string;
  hackathonTitle: string;
  tracks: { name: string }[];
  isAuthenticated: boolean;
  isRegistered: boolean;
  registrationStatus?: string;
  registrationClosed: boolean;
  resultsPublished: boolean;
}

export function RegisterPanel({
  slug,
  hackathonTitle,
  tracks,
  isAuthenticated,
  isRegistered: initialRegistered,
  registrationClosed,
  resultsPublished,
}: RegisterPanelProps) {
  const router = useRouter();
  const [registered, setRegistered] = useState(initialRegistered);
  const [showForm, setShowForm] = useState(false);
  const [participationType, setParticipationType] = useState<"individual" | "team">("individual");
  const [trackPreference, setTrackPreference] = useState(tracks[0]?.name || "");
  const [experienceLevel, setExperienceLevel] = useState("Intermediate");
  const [motivation, setMotivation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSent, setReportSent] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/hackathons/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participationType,
          trackPreference,
          experienceLevel,
          motivation,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not complete registration.");
        setSubmitting(false);
        return;
      }
      setRegistered(true);
      setShowForm(false);
      router.refresh();
    } catch {
      setError("Network error while registering.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReport(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/hackathons/${slug}/register`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reportReason, details: reportDetails }),
    });
    if (res.ok) {
      setReportSent(true);
      setShowReport(false);
    }
  }

  return (
    <div className="space-y-4">
      {resultsPublished && (
        <Button href={`/hackathons/${slug}/results`} variant="accent" size="lg" className="w-full">
          <span>View Results &amp; Leaderboard</span>
          <ArrowUpRight className="w-4 h-4" />
        </Button>
      )}

      {registered ? (
        <div className="border border-[#C8FF00]/50 bg-[#C8FF00]/10 p-5 space-y-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#C8FF00]">
            <Check className="w-4 h-4" /> Slot Locked In Arena
          </div>
          <p className="text-[13px] text-[#F8FAFC]">
            You are registered for <strong>{hackathonTitle}</strong>. Form your squad and deploy
            your submission from your console.
          </p>
          <div className="pt-1">
            <Button href="/dashboard" variant="primary" size="sm" className="w-full">
              Open Builder Console
            </Button>
          </div>
        </div>
      ) : registrationClosed ? (
        <div className="border border-[#232734] bg-[#141720] p-5">
          <p className="editorial-label text-[#FF5500] mb-1">Registration Closed</p>
          <p className="text-[13px] text-[#B4BCCB]">
            The entry window for this competition has elapsed.
          </p>
        </div>
      ) : !isAuthenticated ? (
        <div className="space-y-2.5">
          <Button href="/login" variant="primary" size="lg" className="w-full">
            <Zap className="w-4 h-4" />
            <span>Sign In to Enter Arena</span>
          </Button>
          <p className="text-[12px] text-[#7C8598] text-center">
            New builder?{" "}
            <Link href="/register" className="text-[#C8FF00] underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>
      ) : !showForm ? (
        <Button onClick={() => setShowForm(true)} variant="primary" size="lg" className="w-full">
          <Zap className="w-4 h-4" />
          <span>Join Arena Now</span>
          <ArrowUpRight className="w-4 h-4" />
        </Button>
      ) : (
        <form
          onSubmit={handleRegister}
          className="border border-[#C8FF00] bg-[#07070A] p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#232734] pb-3">
            <span className="editorial-label text-[#C8FF00]">Arena Entry Form</span>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="font-mono text-[11px] text-[#7C8598] hover:text-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {error && (
            <div className="border border-[#FF5500] bg-[#FF5500]/10 p-3 text-[12px] text-[#F8FAFC]">
              {error}
            </div>
          )}

          <div>
            <label className="editorial-label block mb-1.5">Entry Mode</label>
            <div className="grid grid-cols-2 border border-[#232734] divide-x divide-[#232734]">
              {(["individual", "team"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setParticipationType(m)}
                  className={`py-2 font-mono text-[11px] uppercase cursor-pointer ${
                    participationType === m
                      ? "bg-[#C8FF00] text-[#07070A] font-bold"
                      : "bg-[#141720] text-[#B4BCCB]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {tracks.length > 0 && (
            <div>
              <label className="editorial-label block mb-1.5">Track Preference</label>
              <select
                value={trackPreference}
                onChange={(e) => setTrackPreference(e.target.value)}
                className="w-full border border-[#232734] bg-[#141720] px-3 py-2 text-[13px] text-[#F8FAFC]"
              >
                {tracks.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="editorial-label block mb-1.5">Experience Level</label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full border border-[#232734] bg-[#141720] px-3 py-2 text-[13px] text-[#F8FAFC]"
            >
              <option value="Beginner">First-time / Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced / Experienced</option>
            </select>
          </div>

          <div>
            <label className="editorial-label block mb-1.5">What are you building?</label>
            <textarea
              rows={2}
              value={motivation}
              onChange={(e) => setMotivation(e.target.value)}
              placeholder="Optional project focus..."
              className="w-full border border-[#232734] bg-[#141720] px-3 py-2 text-[13px] text-[#F8FAFC]"
            />
          </div>

          <Button type="submit" disabled={submitting} variant="accent" size="md" className="w-full">
            {submitting ? "Locking Slot..." : "Confirm Arena Entry"}
          </Button>
        </form>
      )}

      {isAuthenticated && (
        <div className="pt-2">
          {reportSent ? (
            <p className="font-mono text-[11px] text-[#C8FF00]">
              Report dispatched to BuildAdda moderation.
            </p>
          ) : !showReport ? (
            <button
              type="button"
              onClick={() => setShowReport(true)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#7C8598] hover:text-[#F8FAFC] cursor-pointer"
            >
              <Flag className="w-3 h-3" /> Report an issue
            </button>
          ) : (
            <form
              onSubmit={handleReport}
              className="border border-[#232734] bg-[#141720] p-4 space-y-3"
            >
              <p className="editorial-label text-[#FF5500]">Report Arena</p>
              <input
                type="text"
                required
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Reason"
                className="w-full border border-[#232734] bg-[#07070A] px-3 py-2 text-[12px] text-[#F8FAFC]"
              />
              <textarea
                rows={2}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Details..."
                className="w-full border border-[#232734] bg-[#07070A] px-3 py-2 text-[12px] text-[#F8FAFC]"
              />
              <div className="flex gap-2">
                <Button type="submit" size="sm" variant="accent">
                  Submit
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setShowReport(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
