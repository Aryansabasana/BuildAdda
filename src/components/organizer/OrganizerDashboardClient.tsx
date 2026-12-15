"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  CalendarPlus,
  FolderCheck,
  Megaphone,
  Plus,
  Trash2,
  Trophy,
  Upload,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusTag } from "@/components/ui/StatusTag";
import { AnalyticsChart } from "@/components/ui/AnalyticsChart";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";

type OrgTab = "analytics" | "events" | "registrations" | "partners" | "announcements" | "results";

interface OrganizerDashboardProps {
  initialData: {
    hackathons: Array<{
      _id: string;
      title: string;
      slug: string;
      tagline: string;
      description: string;
      bannerUrl: string;
      organizerName: string;
      status: string;
      mode: "online" | "offline" | "hybrid";
      location: string;
      difficulty: "beginner" | "intermediate" | "advanced";
      categories: string[];
      technologies: string[];
      prizePool: string;
      prizePoolAmount: number;
      registrationDeadline: string;
      startDate: string;
      endDate: string;
      minTeamSize: number;
      maxTeamSize: number;
      eligibility: string;
      rules: string[];
      tracks: { name: string; description: string; prize: string }[];
      schedule: { time: string; title: string; description: string }[];
      problemStatements: { code: string; title: string; summary: string; track: string }[];
      judgingCriteria: { name: string; description: string; weight: number; maxScore: number }[];
      mentors: { name: string; role: string; organization: string }[];
      faqs: { question: string; answer: string }[];
      registrationsCount: number;
      resultsPublished: boolean;
    }>;
    registrations: Array<{
      _id: string;
      hackathonId: string;
      status: string;
      participationType: string;
      trackPreference: string;
      createdAt: string;
      userId: { name: string; email: string; emailVerified: boolean; organization?: string } | null;
      teamId?: { name: string; inviteCode: string } | null;
    }>;
    teams: Array<{
      _id: string;
      hackathonId: string;
      name: string;
      inviteCode: string;
      maxSize: number;
      track: string;
    }>;
    submissions: Array<{
      _id: string;
      hackathonId: string;
      projectName: string;
      tagline: string;
      githubUrl: string;
      liveUrl: string;
      status: string;
      averageScore: number;
      rank?: number;
      awardTitle?: string;
      teamId?: { name: string } | null;
      userId?: { name: string; email: string } | null;
    }>;
    sponsors: Array<{
      _id: string;
      hackathonId: string;
      name: string;
      tier: string;
      description: string;
    }>;
    judges: Array<{
      _id: string;
      hackathonId: string;
      title: string;
      organization: string;
      specialty: string;
      userId: { name: string; email: string } | null;
    }>;
    certificates: Array<{
      _id: string;
      certificateId: string;
      recipientName: string;
      hackathonTitle: string;
      awardTitle: string;
    }>;
    analytics: {
      totalHackathons: number;
      totalRegistrations: number;
      trackedRegistrations: number;
      totalTeams: number;
      verifiedParticipants: number;
      submissionCount: number;
      certificatesIssued: number;
      growthSeries: { label: string; value: number }[];
      perEventStats: { label: string; value: number; secondaryValue: number }[];
    };
  };
}

export function OrganizerDashboardClient({ initialData }: OrganizerDashboardProps) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState<OrgTab>("analytics");
  const [selectedHackId, setSelectedHackId] = useState<string>(
    initialData.hackathons[0]?._id || ""
  );
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [bannerUrl, setBannerUrl] = useState("/banners/systems-grid.svg");
  const [mode, setMode] = useState<"online" | "offline" | "hybrid">("online");
  const [location, setLocation] = useState("Global / Remote");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">(
    "intermediate"
  );
  const [categoriesText, setCategoriesText] = useState("AI & Agents, Developer Infrastructure");
  const [techText, setTechText] = useState("TypeScript, Next.js, MongoDB");
  const [prizePool, setPrizePool] = useState("$25,000");
  const [prizePoolAmount, setPrizePoolAmount] = useState("25000");
  const [regDeadline, setRegDeadline] = useState("2027-01-15");
  const [startDate, setStartDate] = useState("2027-01-20");
  const [endDate, setEndDate] = useState("2027-01-22");
  const [minTeamSize, setMinTeamSize] = useState("1");
  const [maxTeamSize, setMaxTeamSize] = useState("4");
  const [eligibility, setEligibility] = useState(
    "Open to students, engineers, and independent builders globally."
  );
  const [rulesText, setRulesText] = useState(
    "All code must be written during the hackathon window.\nOpen-source libraries are allowed."
  );
  const [scheduleText, setScheduleText] = useState(
    "Day 01 · 09:00 UTC | Kickoff & Briefings | Problem statements unlocked\nDay 03 · 18:00 UTC | Submissions Close | Repos and demos due"
  );
  const [problemsText, setProblemsText] = useState(
    "PS-01 | Autonomous Observability | Build a trace correlation tool | Track 01"
  );
  const [criteriaText, setCriteriaText] = useState(
    "Innovation | Originality of solution | 25\nTechnical Implementation | Engineering rigor | 30\nUser Experience | Clarity and polish | 25\nImpact | Real-world value | 20"
  );
  const [tracksText, setTracksText] = useState(
    "Track 01 — Core Infrastructure | Developer runtimes & tooling | $15,000\nTrack 02 — Applied AI | Agent workflows | $10,000"
  );
  const [savingEvent, setSavingEvent] = useState(false);

  const [spName, setSpName] = useState("");
  const [spTier, setSpTier] = useState("Gold");
  const [spDesc, setSpDesc] = useState("");
  const [judgeEmail, setJudgeEmail] = useState("");
  const [judgeTitle, setJudgeTitle] = useState("Principal Technical Judge");
  const [judgeOrg, setJudgeOrg] = useState("");
  const [annTitle, setAnnTitle] = useState("");
  const [annMessage, setAnnMessage] = useState("");

  function flash(type: "ok" | "err", text: string) {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  }

  async function refreshOrganizerData() {
    const res = await fetch("/api/organizer", { cache: "no-store" });
    if (res.ok) {
      const next = await res.json();
      setData(next);
      if (!selectedHackId && next.hackathons[0]) {
        setSelectedHackId(next.hackathons[0]._id);
      }
    }
    router.refresh();
  }

  function handleBannerFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 900 * 1024) {
      flash("err", "Please select a banner image under 900KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBannerUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function loadHackathonForEdit(h: OrganizerDashboardProps["initialData"]["hackathons"][number]) {
    setEditingId(h._id);
    setTitle(h.title);
    setTagline(h.tagline);
    setDescription(h.description);
    setBannerUrl(h.bannerUrl || "/banners/systems-grid.svg");
    setMode(h.mode);
    setLocation(h.location);
    setDifficulty(h.difficulty);
    setCategoriesText((h.categories || []).join(", "));
    setTechText((h.technologies || []).join(", "));
    setPrizePool(h.prizePool);
    setPrizePoolAmount(String(h.prizePoolAmount || 0));
    setRegDeadline(new Date(h.registrationDeadline).toISOString().slice(0, 10));
    setStartDate(new Date(h.startDate).toISOString().slice(0, 10));
    setEndDate(new Date(h.endDate).toISOString().slice(0, 10));
    setMinTeamSize(String(h.minTeamSize));
    setMaxTeamSize(String(h.maxTeamSize));
    setEligibility(h.eligibility);
    setRulesText((h.rules || []).join("\n"));
    setScheduleText(
      (h.schedule || []).map((s) => `${s.time} | ${s.title} | ${s.description}`).join("\n")
    );
    setProblemsText(
      (h.problemStatements || [])
        .map((p) => `${p.code} | ${p.title} | ${p.summary} | ${p.track}`)
        .join("\n")
    );
    setCriteriaText(
      (h.judgingCriteria || [])
        .map((c) => `${c.name} | ${c.description} | ${c.weight}`)
        .join("\n")
    );
    setTracksText(
      (h.tracks || []).map((t) => `${t.name} | ${t.description} | ${t.prize}`).join("\n")
    );
    setTab("events");
  }

  function resetEventForm() {
    setEditingId(null);
    setTitle("");
    setTagline("");
    setDescription("");
  }

  async function handleSaveHackathon(e: React.FormEvent) {
    e.preventDefault();
    setSavingEvent(true);

    const payload = {
      title,
      tagline,
      description,
      bannerUrl,
      mode,
      location,
      difficulty,
      categories: categoriesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: techText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      prizePool,
      prizePoolAmount: Number(prizePoolAmount || 0),
      registrationDeadline: new Date(regDeadline).toISOString(),
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
      minTeamSize: Number(minTeamSize || 1),
      maxTeamSize: Number(maxTeamSize || 4),
      eligibility,
      rules: rulesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      schedule: scheduleText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [time = "", titleVal = "", descriptionVal = ""] = line
            .split("|")
            .map((x) => x.trim());
          return { time, title: titleVal, description: descriptionVal };
        }),
      problemStatements: problemsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [code = "PS-01", titleVal = "", summary = "", track = ""] = line
            .split("|")
            .map((x) => x.trim());
          return { code, title: titleVal, summary, track };
        }),
      judgingCriteria: criteriaText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [name = "", descriptionVal = "", weightStr = "25"] = line
            .split("|")
            .map((x) => x.trim());
          return {
            name,
            description: descriptionVal,
            weight: Number(weightStr) || 25,
            maxScore: 10,
          };
        }),
      tracks: tracksText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [name = "", descriptionVal = "", prize = ""] = line.split("|").map((x) => x.trim());
          return { name, description: descriptionVal, prize };
        }),
    };

    const url = editingId
      ? `/api/organizer/hackathons/${editingId}`
      : "/api/organizer/hackathons";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    setSavingEvent(false);

    if (!res.ok) {
      flash("err", json.error || "Could not save hackathon.");
      return;
    }

    flash(
      "ok",
      editingId
        ? `Updated "${json.hackathon.title}".`
        : `Created "${json.hackathon.title}" (${json.hackathon.status.replace("_", " ")}).`
    );
    resetEventForm();
    await refreshOrganizerData();
  }

  async function runHackathonAction(hackId: string, body: Record<string, unknown>, msg: string) {
    const res = await fetch(`/api/organizer/hackathons/${hackId}/actions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) {
      flash("err", json.error || "Action failed.");
      return;
    }
    flash("ok", msg);
    await refreshOrganizerData();
  }

  const navTabs: { key: OrgTab; label: string; icon: React.ElementType }[] = [
    { key: "analytics", label: "Analytics & Overview", icon: BarChart3 },
    { key: "events", label: "Create & Manage Arenas", icon: CalendarPlus },
    { key: "registrations", label: "Registrations & Squads", icon: Users },
    { key: "partners", label: "Sponsors & Judges", icon: Plus },
    { key: "announcements", label: "Announcements", icon: Megaphone },
    { key: "results", label: "Submissions & Results", icon: Trophy },
  ];

  const scopedRegistrations = selectedHackId
    ? data.registrations.filter((r) => r.hackathonId === selectedHackId)
    : data.registrations;

  const scopedTeams = selectedHackId
    ? data.teams.filter((t) => t.hackathonId === selectedHackId)
    : data.teams;

  const scopedSubmissions = selectedHackId
    ? data.submissions.filter((s) => s.hackathonId === selectedHackId)
    : data.submissions;

  const scopedSponsors = selectedHackId
    ? data.sponsors.filter((s) => s.hackathonId === selectedHackId)
    : data.sponsors;

  const scopedJudges = selectedHackId
    ? data.judges.filter((j) => j.hackathonId === selectedHackId)
    : data.judges;

  const selectedHackathon = data.hackathons.find((h) => h._id === selectedHackId);
  const inputClass =
    "w-full border border-[#232734] bg-[#07070A] px-3 py-2.5 text-[13px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none";

  return (
    <div className="max-w-[1320px] mx-auto w-full px-5 md:px-10 py-10 md:py-14">
      <div className="pb-8 border-b border-[#232734] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="editorial-label text-[#FF5500] mb-2">Organizer Command Center</p>
          <h1 className="arena-display text-[42px] md:text-[54px] text-[#F8FAFC]">
            Arena <span className="text-[#C8FF00]">operations.</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {data.hackathons.length > 0 && (
            <select
              value={selectedHackId}
              onChange={(e) => setSelectedHackId(e.target.value)}
              className="border border-[#232734] bg-[#0D0F14] px-3 py-2 text-[13px] text-[#F8FAFC]"
            >
              <option value="">All Managed Arenas</option>
              {data.hackathons.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.title}
                </option>
              ))}
            </select>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              resetEventForm();
              setTab("events");
            }}
          >
            <Plus className="w-3.5 h-3.5" /> New Hackathon
          </Button>
        </div>
      </div>

      {notice && (
        <div
          className={`mt-6 border px-4 py-3 text-[13px] ${
            notice.type === "ok"
              ? "border-[#C8FF00]/50 bg-[#C8FF00]/10 text-[#F8FAFC]"
              : "border-[#FF5500] bg-[#FF5500]/10 text-[#F8FAFC]"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Tab Strip */}
      <div className="mt-6 border-b border-[#232734] flex flex-wrap gap-1">
        {navTabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-4 py-3 font-mono text-[12px] uppercase tracking-[0.06em] inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
                active
                  ? "border-[#C8FF00] text-[#C8FF00]"
                  : "border-transparent text-[#7C8598] hover:text-[#F8FAFC]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ANALYTICS */}
      {tab === "analytics" && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border border-[#232734] divide-y md:divide-y-0 md:divide-x divide-[#232734] bg-[#0D0F14]">
            {[
              { label: "Total Events", val: data.analytics.totalHackathons, color: "text-[#F8FAFC]" },
              {
                label: "Registrations",
                val: data.analytics.totalRegistrations,
                color: "text-[#C8FF00]",
              },
              { label: "Total Squads", val: data.analytics.totalTeams, color: "text-[#38BDF8]" },
              {
                label: "Verified",
                val: data.analytics.verifiedParticipants,
                color: "text-[#C8FF00]",
              },
              { label: "Submissions", val: data.analytics.submissionCount, color: "text-[#FF5500]" },
              {
                label: "Certificates",
                val: data.analytics.certificatesIssued,
                color: "text-[#F8FAFC]",
              },
            ].map((s) => (
              <div key={s.label} className="p-5">
                <p className="editorial-label">{s.label}</p>
                <p className={`arena-display text-[38px] mt-1 tabular-num ${s.color}`}>{s.val}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalyticsChart
              title="Registrations vs Submissions by Arena"
              subtitle="Lime: Registrations / Orange: Submissions"
              data={data.analytics.perEventStats}
            />
            <AnalyticsChart
              title="Registration Growth Timeline"
              subtitle="Recorded Signups Over Time"
              data={data.analytics.growthSeries}
            />
          </div>

          <div className="border border-[#232734] bg-[#0D0F14]">
            <div className="px-5 py-4 border-b border-[#232734]">
              <h2 className="text-[15px] font-semibold text-[#F8FAFC]">Managed Arenas</h2>
            </div>
            <div className="divide-y divide-[#232734]">
              {data.hackathons.map((h) => (
                <div
                  key={h._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StatusTag
                        tone={
                          h.status === "approved"
                            ? "success"
                            : h.status === "pending_approval"
                              ? "accent"
                              : "muted"
                        }
                      >
                        {h.status.replace("_", " ")}
                      </StatusTag>
                      <span className="font-mono text-[11px] text-[#38BDF8]">{h.mode}</span>
                    </div>
                    <Link
                      href={`/hackathons/${h.slug}`}
                      className="text-[16px] font-semibold text-[#F8FAFC] hover:text-[#C8FF00]"
                    >
                      {h.title}
                    </Link>
                    <p className="font-mono text-[11px] text-[#7C8598] mt-0.5">
                      Prize: {h.prizePool} · Regs: {h.registrationsCount} · Deadline:{" "}
                      {formatDate(h.registrationDeadline)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => loadHackathonForEdit(h)}>
                      Edit Details
                    </Button>
                    <Button size="sm" variant="ghost" href={`/hackathons/${h.slug}`}>
                      Public Page ↗
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CREATE / EDIT */}
      {tab === "events" && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveHackathon}
            className="lg:col-span-8 border border-[#232734] bg-[#0D0F14] p-6 md:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#232734] pb-4">
              <div>
                <p className="editorial-label text-[#FF5500]">
                  {editingId ? "Edit Arena Specification" : "Create Arena"}
                </p>
                <h2 className="arena-display text-[32px] text-[#F8FAFC] mt-1">
                  {editingId ? title : "Launch a new competition."}
                </h2>
              </div>
              {editingId && (
                <Button type="button" size="sm" variant="ghost" onClick={resetEventForm}>
                  Switch to Create New
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="editorial-label block mb-1.5">Hackathon Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Foundry Distributed Systems Jam"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">Tagline *</label>
                <input
                  type="text"
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="48 hours of systems engineering."
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="editorial-label block mb-1.5">Full Description *</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="border border-[#232734] bg-[#141720] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="editorial-label text-[#C8FF00]">Event Artwork Banner</label>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C8FF00] bg-[#07070A] text-[#C8FF00] text-[12px] font-mono uppercase cursor-pointer hover:bg-[#C8FF00] hover:text-[#07070A] transition-colors">
                  <Upload className="w-3.5 h-3.5" /> Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <select
                  value={bannerUrl.startsWith("data:") ? "custom" : bannerUrl}
                  onChange={(e) => {
                    if (e.target.value !== "custom") setBannerUrl(e.target.value);
                  }}
                  className="border border-[#232734] bg-[#07070A] px-3 py-2 text-[12px] text-[#F8FAFC]"
                >
                  <option value="/banners/systems-grid.svg">Preset: Systems Grid</option>
                  <option value="/banners/ai-monolith.svg">Preset: AI Monolith</option>
                  <option value="/banners/climate-vector.svg">Preset: Climate Vector</option>
                  <option value="/banners/fintech-blueprint.svg">Preset: Fintech Blueprint</option>
                  {bannerUrl.startsWith("data:") && <option value="custom">Uploaded Image</option>}
                </select>
                <input
                  type="text"
                  value={bannerUrl.startsWith("data:") ? "Uploaded local image" : bannerUrl}
                  onChange={(e) => setBannerUrl(e.target.value)}
                  className="border border-[#232734] bg-[#07070A] px-3 py-2 font-mono text-[12px] text-[#F8FAFC]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="editorial-label block mb-1.5">Mode</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as "online" | "offline" | "hybrid")}
                  className={inputClass}
                >
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="editorial-label block mb-1.5">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) =>
                    setDifficulty(e.target.value as "beginner" | "intermediate" | "advanced")
                  }
                  className={inputClass}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="editorial-label block mb-1.5">Min Squad</label>
                <input
                  type="number"
                  min={1}
                  value={minTeamSize}
                  onChange={(e) => setMinTeamSize(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">Max Squad</label>
                <input
                  type="number"
                  min={1}
                  value={maxTeamSize}
                  onChange={(e) => setMaxTeamSize(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="editorial-label block mb-1.5">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">Prize Pool Label</label>
                <input
                  type="text"
                  value={prizePool}
                  onChange={(e) => setPrizePool(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">Prize Amount (USD)</label>
                <input
                  type="number"
                  value={prizePoolAmount}
                  onChange={(e) => setPrizePoolAmount(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="editorial-label block mb-1.5">Registration Deadline</label>
                <input
                  type="date"
                  value={regDeadline}
                  onChange={(e) => setRegDeadline(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="editorial-label block mb-1.5">Categories (comma separated)</label>
                <input
                  type="text"
                  value={categoriesText}
                  onChange={(e) => setCategoriesText(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">Technologies (comma separated)</label>
                <input
                  type="text"
                  value={techText}
                  onChange={(e) => setTechText(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="editorial-label block mb-1.5">Eligibility Criteria</label>
              <input
                type="text"
                value={eligibility}
                onChange={(e) => setEligibility(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="editorial-label block mb-1.5">
                  Tracks (Name | Description | Prize)
                </label>
                <textarea
                  rows={3}
                  value={tracksText}
                  onChange={(e) => setTracksText(e.target.value)}
                  className={`${inputClass} font-mono text-[11px]`}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">
                  Schedule (Time | Title | Description)
                </label>
                <textarea
                  rows={3}
                  value={scheduleText}
                  onChange={(e) => setScheduleText(e.target.value)}
                  className={`${inputClass} font-mono text-[11px]`}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">
                  Problem Statements (Code | Title | Summary | Track)
                </label>
                <textarea
                  rows={3}
                  value={problemsText}
                  onChange={(e) => setProblemsText(e.target.value)}
                  className={`${inputClass} font-mono text-[11px]`}
                />
              </div>
              <div>
                <label className="editorial-label block mb-1.5">
                  Judging Criteria (Name | Description | Weight%)
                </label>
                <textarea
                  rows={3}
                  value={criteriaText}
                  onChange={(e) => setCriteriaText(e.target.value)}
                  className={`${inputClass} font-mono text-[11px]`}
                />
              </div>
            </div>

            <div>
              <label className="editorial-label block mb-1.5">Rules (one per line)</label>
              <textarea
                rows={2}
                value={rulesText}
                onChange={(e) => setRulesText(e.target.value)}
                className={inputClass}
              />
            </div>

            <Button type="submit" disabled={savingEvent} variant="primary" size="lg">
              {savingEvent
                ? "Saving..."
                : editingId
                  ? "Update Hackathon"
                  : "Submit Hackathon for Listing"}
            </Button>
          </form>

          <div className="lg:col-span-4 border border-[#232734] bg-[#0D0F14] p-6 space-y-3">
            <p className="editorial-label text-[#38BDF8]">Your Arenas ({data.hackathons.length})</p>
            {data.hackathons.map((h) => (
              <div key={h._id} className="border border-[#232734] bg-[#07070A] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <StatusTag tone={h.status === "approved" ? "success" : "accent"}>
                    {h.status.replace("_", " ")}
                  </StatusTag>
                  <span className="font-mono text-[11px] text-[#C8FF00]">{h.prizePool}</span>
                </div>
                <h3 className="text-[14px] font-semibold text-[#F8FAFC]">{h.title}</h3>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" variant="secondary" onClick={() => loadHackathonForEdit(h)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" href={`/hackathons/${h.slug}`}>
                    View ↗
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: REGISTRATIONS & TEAMS */}
      {tab === "registrations" && (
        <div className="mt-8 space-y-8">
          <div className="border border-[#232734] bg-[#0D0F14]">
            <div className="px-5 py-4 border-b border-[#232734]">
              <h2 className="text-[15px] font-semibold text-[#F8FAFC]">
                Competitor Registrations ({scopedRegistrations.length})
              </h2>
            </div>
            {scopedRegistrations.length === 0 ? (
              <div className="p-6 text-[13px] text-[#7C8598]">No registrations recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#141720] border-b border-[#232734] editorial-label">
                    <tr>
                      <th className="py-3 px-4">Builder</th>
                      <th className="py-3 px-4">Verified</th>
                      <th className="py-3 px-4">Squad / Mode</th>
                      <th className="py-3 px-4">Track</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#232734]">
                    {scopedRegistrations.map((reg) => (
                      <tr key={reg._id}>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[#F8FAFC]">
                            {reg.userId?.name || "Unknown"}
                          </div>
                          <div className="text-[11px] font-mono text-[#7C8598]">
                            {reg.userId?.email}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusTag tone={reg.userId?.emailVerified ? "success" : "muted"}>
                            {reg.userId?.emailVerified ? "Verified" : "Pending"}
                          </StatusTag>
                        </td>
                        <td className="py-3.5 px-4">
                          {reg.teamId ? (
                            <span className="font-mono text-[12px] text-[#C8FF00]">
                              {reg.teamId.name} ({reg.teamId.inviteCode})
                            </span>
                          ) : (
                            <span className="capitalize text-[#B4BCCB]">
                              {reg.participationType}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-[#B4BCCB]">
                          {reg.trackPreference || "—"}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusTag tone={reg.status === "confirmed" ? "success" : "warning"}>
                            {reg.status}
                          </StatusTag>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <select
                            value={reg.status}
                            onChange={(e) =>
                              runHackathonAction(
                                reg.hackathonId,
                                {
                                  action: "update_registration_status",
                                  registrationId: reg._id,
                                  status: e.target.value,
                                },
                                "Registration status updated."
                              )
                            }
                            className="border border-[#232734] bg-[#07070A] px-2 py-1 text-[12px] text-[#F8FAFC]"
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="registered">Registered</option>
                            <option value="waitlisted">Waitlisted</option>
                            <option value="withdrawn">Withdrawn</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="border border-[#232734] bg-[#0D0F14]">
            <div className="px-5 py-4 border-b border-[#232734]">
              <h2 className="text-[15px] font-semibold text-[#F8FAFC]">
                Registered Squads ({scopedTeams.length})
              </h2>
            </div>
            <div className="divide-y divide-[#232734]">
              {scopedTeams.map((t) => (
                <div key={t._id} className="p-4 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-[#F8FAFC]">{t.name}</span>
                    <span className="ml-3 font-mono text-[12px] text-[#C8FF00]">
                      {t.inviteCode}
                    </span>
                  </div>
                  <span className="font-mono text-[12px] text-[#7C8598]">
                    Max {t.maxSize} members · {t.track || "General"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SPONSORS & JUDGES */}
      {tab === "partners" && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="border border-[#232734] bg-[#0D0F14] p-6 space-y-5">
            <h2 className="arena-display text-[30px] text-[#F8FAFC]">
              Manage <span className="text-[#C8FF00]">sponsors.</span>
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!selectedHackId) {
                  flash("err", "Select a specific hackathon in the top-right dropdown first.");
                  return;
                }
                await runHackathonAction(
                  selectedHackId,
                  { action: "add_sponsor", name: spName, tier: spTier, description: spDesc },
                  `Added sponsor ${spName}.`
                );
                setSpName("");
                setSpDesc("");
              }}
              className="space-y-3 border-b border-[#232734] pb-5"
            >
              <input
                type="text"
                required
                value={spName}
                onChange={(e) => setSpName(e.target.value)}
                placeholder="Sponsor organization name"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={spTier}
                  onChange={(e) => setSpTier(e.target.value)}
                  className={inputClass}
                >
                  <option value="Title">Title Partner</option>
                  <option value="Platinum">Platinum</option>
                  <option value="Gold">Gold</option>
                  <option value="Community">Community</option>
                </select>
                <input
                  type="text"
                  value={spDesc}
                  onChange={(e) => setSpDesc(e.target.value)}
                  placeholder="Contribution / credits"
                  className={inputClass}
                />
              </div>
              <Button type="submit" size="sm" variant="primary">
                Add Sponsor
              </Button>
            </form>

            <div className="divide-y divide-[#232734]">
              {scopedSponsors.map((sp) => (
                <div key={sp._id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-[#FF5500]">
                      {sp.tier}
                    </span>
                    <div className="text-[14px] font-semibold text-[#F8FAFC]">{sp.name}</div>
                    <div className="text-[12px] text-[#B4BCCB]">{sp.description}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      runHackathonAction(
                        sp.hackathonId,
                        { action: "remove_sponsor", sponsorId: sp._id },
                        "Sponsor removed."
                      )
                    }
                    className="p-2 text-[#7C8598] hover:text-[#FF5500] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#232734] bg-[#0D0F14] p-6 space-y-5">
            <h2 className="arena-display text-[30px] text-[#F8FAFC]">
              Assign <span className="text-[#38BDF8]">judges.</span>
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!selectedHackId) {
                  flash("err", "Select a specific hackathon in the top-right dropdown first.");
                  return;
                }
                await runHackathonAction(
                  selectedHackId,
                  {
                    action: "add_judge",
                    email: judgeEmail,
                    title: judgeTitle,
                    organization: judgeOrg,
                  },
                  `Judge assigned (${judgeEmail}).`
                );
                setJudgeEmail("");
              }}
              className="space-y-3 border-b border-[#232734] pb-5"
            >
              <input
                type="email"
                required
                value={judgeEmail}
                onChange={(e) => setJudgeEmail(e.target.value)}
                placeholder="Judge's HACKORA email (e.g. priya@hackora.dev)"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={judgeTitle}
                  onChange={(e) => setJudgeTitle(e.target.value)}
                  placeholder="Title"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={judgeOrg}
                  onChange={(e) => setJudgeOrg(e.target.value)}
                  placeholder="Organization"
                  className={inputClass}
                />
              </div>
              <Button type="submit" size="sm" variant="primary">
                Assign Judge to Arena
              </Button>
            </form>

            <div className="divide-y divide-[#232734]">
              {scopedJudges.map((j) => (
                <div key={j._id} className="py-3">
                  <div className="text-[14px] font-semibold text-[#F8FAFC]">
                    {j.userId?.name || "Judge"}
                  </div>
                  <div className="text-[12px] text-[#B4BCCB]">
                    {j.userId?.email} · {j.title} {j.organization ? `at ${j.organization}` : ""}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ANNOUNCEMENTS */}
      {tab === "announcements" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!selectedHackId) {
              flash("err", "Select a specific hackathon in the top-right dropdown.");
              return;
            }
            await runHackathonAction(
              selectedHackId,
              { action: "send_announcement", title: annTitle, message: annMessage },
              "Announcement dispatched to registered competitors."
            );
            setAnnTitle("");
            setAnnMessage("");
          }}
          className="mt-8 max-w-2xl border border-[#232734] bg-[#0D0F14] p-6 md:p-8 space-y-4"
        >
          <p className="editorial-label text-[#FF5500]">Broadcast Center</p>
          <h2 className="arena-display text-[32px] text-[#F8FAFC]">
            Send competitor <span className="text-[#C8FF00]">announcement.</span>
          </h2>
          <p className="text-[13px] text-[#B4BCCB]">
            Target arena:{" "}
            <strong className="text-[#38BDF8]">
              {selectedHackathon?.title || "Select an arena above"}
            </strong>
          </p>
          <input
            type="text"
            required
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Announcement headline"
            className={inputClass}
          />
          <textarea
            rows={4}
            required
            value={annMessage}
            onChange={(e) => setAnnMessage(e.target.value)}
            placeholder="Write announcement details for all confirmed participants..."
            className={inputClass}
          />
          <Button type="submit" variant="primary">
            Broadcast to Competitors
          </Button>
        </form>
      )}

      {/* TAB 6: SUBMISSIONS & RESULTS */}
      {tab === "results" && (
        <div className="mt-8 space-y-6">
          {selectedHackathon && (
            <div className="border border-[#232734] bg-[#0D0F14] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="editorial-label text-[#38BDF8]">Publication Controls</p>
                <h2 className="arena-display text-[30px] text-[#F8FAFC] mt-1">
                  {selectedHackathon.title}
                </h2>
                <p className="text-[13px] text-[#B4BCCB]">
                  Status: {selectedHackathon.resultsPublished ? "Results Published" : "Evaluating"}{" "}
                  · {scopedSubmissions.length} submissions
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    runHackathonAction(
                      selectedHackathon._id,
                      { action: "publish_results" },
                      "Results ranked and published publicly!"
                    )
                  }
                >
                  <Trophy className="w-3.5 h-3.5" /> Publish Results
                </Button>
                <Button
                  size="sm"
                  variant="accent"
                  onClick={() =>
                    runHackathonAction(
                      selectedHackathon._id,
                      { action: "issue_certificates", includeAllParticipants: true },
                      "Verifiable certificates issued to builders!"
                    )
                  }
                >
                  <Award className="w-3.5 h-3.5" /> Issue Certificates
                </Button>
              </div>
            </div>
          )}

          {scopedSubmissions.length === 0 ? (
            <EmptyState
              icon={FolderCheck}
              title="No submissions yet"
              description="Projects submitted by squads will appear here for review, ranking, and certificate issuance."
            />
          ) : (
            <div className="border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
              {scopedSubmissions.map((sub) => (
                <div
                  key={sub._id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {sub.rank && (
                        <span className="font-mono text-[12px] font-bold text-[#FF5500]">
                          #{sub.rank}
                        </span>
                      )}
                      <StatusTag tone={sub.status === "evaluated" ? "success" : "accent"}>
                        {sub.status.replace("_", " ")}
                      </StatusTag>
                      {sub.awardTitle && <StatusTag tone="default">{sub.awardTitle}</StatusTag>}
                    </div>
                    <h3 className="text-[16px] font-semibold text-[#F8FAFC]">{sub.projectName}</h3>
                    <p className="text-[12px] text-[#B4BCCB] mt-0.5">
                      {sub.teamId?.name ? `Squad ${sub.teamId.name}` : sub.userId?.name} ·{" "}
                      <a
                        href={sub.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline text-[#38BDF8]"
                      >
                        GitHub ↗
                      </a>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="font-mono text-[15px] font-bold text-[#C8FF00] tabular-num mr-2">
                      {sub.averageScore.toFixed(1)}{" "}
                      <span className="text-[11px] text-[#7C8598]">/100</span>
                    </div>
                    <select
                      value={sub.status}
                      onChange={(e) =>
                        runHackathonAction(
                          sub.hackathonId,
                          {
                            action: "update_submission",
                            submissionId: sub._id,
                            status: e.target.value,
                          },
                          "Submission status updated."
                        )
                      }
                      className="border border-[#232734] bg-[#07070A] px-2.5 py-1.5 text-[12px] text-[#F8FAFC]"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="under_review">Under Review</option>
                      <option value="evaluated">Evaluated</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
