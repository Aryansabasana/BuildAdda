"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Bell,
  Check,
  Copy,
  Download,
  FolderGit2,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusTag } from "@/components/ui/StatusTag";
import { EmptyState } from "@/components/ui/EmptyState";
import { downloadCertificatePdf } from "@/lib/certificate-pdf";
import { formatDate, formatDateRange } from "@/lib/utils";

type TabKey =
  | "overview"
  | "hackathons"
  | "teams"
  | "submissions"
  | "certificates"
  | "notifications"
  | "settings";

interface DashboardProps {
  initialData: {
    user: {
      id: string;
      name: string;
      email: string;
      role: string;
      emailVerified: boolean;
      title: string;
      organization: string;
      bio: string;
      skills: string[];
      githubUrl: string;
      portfolioUrl: string;
    };
    registrations: Array<{
      _id: string;
      status: string;
      participationType: string;
      trackPreference: string;
      hackathonId: {
        _id: string;
        title: string;
        slug: string;
        organizerName: string;
        registrationDeadline: string;
        startDate: string;
        endDate: string;
        mode: string;
        prizePool: string;
        minTeamSize: number;
        maxTeamSize: number;
        tracks?: { name: string }[];
        problemStatements?: { code: string; title: string }[];
      } | null;
      teamId?: string;
    }>;
    teams: Array<{
      _id: string;
      name: string;
      inviteCode: string;
      leaderId: string;
      maxSize: number;
      track: string;
      hackathonId: {
        _id: string;
        title: string;
        slug: string;
        minTeamSize: number;
        maxTeamSize: number;
      } | null;
      members: Array<{
        _id: string;
        role: "leader" | "member";
        contributionRole: string;
        userId: {
          _id: string;
          name: string;
          email: string;
          title?: string;
        };
      }>;
    }>;
    submissions: Array<{
      _id: string;
      projectName: string;
      tagline: string;
      description: string;
      problemStatementCode: string;
      track: string;
      githubUrl: string;
      liveUrl: string;
      demoVideoUrl: string;
      presentationUrl: string;
      technologies: string[];
      memberContributions: { memberName: string; role: string; contribution: string }[];
      status: "not_submitted" | "submitted" | "under_review" | "evaluated";
      averageScore: number;
      rank?: number;
      awardTitle?: string;
      hackathonId: {
        _id: string;
        title: string;
        slug: string;
        resultsPublished: boolean;
      } | null;
      teamId?: { _id: string; name: string } | null;
    }>;
    certificates: Array<{
      _id: string;
      certificateId: string;
      recipientName: string;
      hackathonTitle: string;
      organizerName: string;
      type: "winner" | "finalist" | "participant";
      awardTitle: string;
      projectName: string;
      issuedAt: string;
    }>;
    notifications: Array<{
      _id: string;
      title: string;
      message: string;
      type: string;
      read: boolean;
      link: string;
      createdAt: string;
    }>;
  };
}

export function ParticipantDashboardClient({ initialData }: DashboardProps) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState<TabKey>("overview");
  const [bannerMsg, setBannerMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [createHackId, setCreateHackId] = useState(
    initialData.registrations[0]?.hackathonId?._id || ""
  );
  const [teamName, setTeamName] = useState("");
  const [teamTrack, setTeamTrack] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joinRole, setJoinRole] = useState("Full-Stack Engineer");
  const [inviteEmailMap, setInviteEmailMap] = useState<Record<string, string>>({});
  const [copiedCode, setCopiedCode] = useState("");

  const [subHackId, setSubHackId] = useState(
    initialData.registrations[0]?.hackathonId?._id || ""
  );
  const [projName, setProjName] = useState("");
  const [projTagline, setProjTagline] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projProblem, setProjProblem] = useState("");
  const [projTrack, setProjTrack] = useState("");
  const [projGithub, setProjGithub] = useState("");
  const [projLive, setProjLive] = useState("");
  const [projVideo, setProjVideo] = useState("");
  const [projDeck, setProjDeck] = useState("");
  const [projTech, setProjTech] = useState("");
  const [projContrib, setProjContrib] = useState("");
  const [savingSub, setSavingSub] = useState(false);

  const [profName, setProfName] = useState(data.user.name);
  const [profTitle, setProfTitle] = useState(data.user.title);
  const [profOrg, setProfOrg] = useState(data.user.organization);
  const [profBio, setProfBio] = useState(data.user.bio);
  const [profSkills, setProfSkills] = useState((data.user.skills || []).join(", "));
  const [profGithub, setProfGithub] = useState(data.user.githubUrl);
  const [profPortfolio, setProfPortfolio] = useState(data.user.portfolioUrl);

  async function refreshDashboard() {
    const res = await fetch("/api/dashboard", { cache: "no-store" });
    if (res.ok) {
      const next = await res.json();
      setData(next);
    }
    router.refresh();
  }

  function flash(type: "ok" | "err", text: string) {
    setBannerMsg({ type, text });
    setTimeout(() => setBannerMsg(null), 5000);
  }

  async function handleCreateTeam(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hackathonId: createHackId, name: teamName, track: teamTrack }),
    });
    const json = await res.json();
    if (!res.ok) {
      flash("err", json.error || "Failed to create team.");
      return;
    }
    setTeamName("");
    setTeamTrack("");
    flash("ok", `Squad "${json.team.name}" created with invite code ${json.team.inviteCode}.`);
    await refreshDashboard();
  }

  async function handleJoinTeam(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/teams/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inviteCode: joinCode, contributionRole: joinRole }),
    });
    const json = await res.json();
    if (!res.ok) {
      flash("err", json.error || "Could not join squad.");
      return;
    }
    setJoinCode("");
    flash("ok", `Joined squad "${json.team.name}".`);
    await refreshDashboard();
  }

  async function handleTeamAction(teamId: string, payload: Record<string, string>) {
    const res = await fetch(`/api/teams/${teamId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      flash("err", json.error || "Action failed.");
      return;
    }
    flash("ok", json.message || "Squad updated.");
    await refreshDashboard();
  }

  function loadSubmissionIntoEditor(sub: DashboardProps["initialData"]["submissions"][number]) {
    if (!sub.hackathonId) return;
    setSubHackId(sub.hackathonId._id);
    setProjName(sub.projectName);
    setProjTagline(sub.tagline);
    setProjDesc(sub.description);
    setProjProblem(sub.problemStatementCode);
    setProjTrack(sub.track);
    setProjGithub(sub.githubUrl);
    setProjLive(sub.liveUrl);
    setProjVideo(sub.demoVideoUrl);
    setProjDeck(sub.presentationUrl);
    setProjTech((sub.technologies || []).join(", "));
    setProjContrib(
      (sub.memberContributions || [])
        .map((c) => `${c.memberName} | ${c.role} | ${c.contribution}`)
        .join("\n")
    );
    setTab("submissions");
  }

  async function handleSubmitProject(e: React.FormEvent) {
    e.preventDefault();
    setSavingSub(true);
    const technologies = projTech
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const memberContributions = projContrib
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [memberName = "", role = "", contribution = ""] = line.split("|").map((x) => x.trim());
        return { memberName, role, contribution };
      })
      .filter((c) => c.memberName);

    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hackathonId: subHackId,
        projectName: projName,
        tagline: projTagline,
        description: projDesc,
        problemStatementCode: projProblem,
        track: projTrack,
        githubUrl: projGithub,
        liveUrl: projLive,
        demoVideoUrl: projVideo,
        presentationUrl: projDeck,
        technologies,
        memberContributions,
      }),
    });
    const json = await res.json();
    setSavingSub(false);
    if (!res.ok) {
      flash("err", json.error || "Failed to save submission.");
      return;
    }
    flash("ok", `Submission "${json.submission.projectName}" saved.`);
    await refreshDashboard();
  }

  async function markNotificationsRead(id?: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { notificationId: id } : { markAll: true }),
    });
    await refreshDashboard();
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: profName,
        title: profTitle,
        organization: profOrg,
        bio: profBio,
        skills: profSkills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        githubUrl: profGithub,
        portfolioUrl: profPortfolio,
      }),
    });
    if (!res.ok) {
      flash("err", "Failed to save profile settings.");
      return;
    }
    flash("ok", "Profile settings saved.");
    await refreshDashboard();
  }

  const unreadCount = data.notifications.filter((n) => !n.read).length;

  const navItems: { key: TabKey; label: string; count?: number; icon: React.ElementType }[] = [
    { key: "overview", label: "Overview", icon: Calendar },
    { key: "hackathons", label: "My Competitions", count: data.registrations.length, icon: ShieldCheck },
    { key: "teams", label: "My Squads", count: data.teams.length, icon: Users },
    { key: "submissions", label: "Submissions", count: data.submissions.length, icon: FolderGit2 },
    { key: "certificates", label: "Achievements & Certs", count: data.certificates.length, icon: Award },
    { key: "notifications", label: "Notifications", count: unreadCount, icon: Bell },
    { key: "settings", label: "Profile Settings", icon: Settings },
  ];

  const [now] = useState(() => Date.now());

  const upcomingDeadlines = data.registrations
    .filter((r) => r.hackathonId && new Date(r.hackathonId.endDate).getTime() >= now)
    .sort(
      (a, b) =>
        new Date(a.hackathonId!.registrationDeadline).getTime() -
        new Date(b.hackathonId!.registrationDeadline).getTime()
    );

  const inputClass =
    "w-full border border-[#232734] bg-[#07070A] px-3.5 py-2.5 text-[13px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none";

  return (
    <div className="max-w-[1320px] mx-auto w-full px-5 md:px-10 py-10 md:py-14">
      {/* Header */}
      <div className="pb-8 border-b border-[#232734] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="editorial-label text-[#FF5500] mb-2">Builder Arena Console</p>
          <h1 className="arena-display text-[42px] md:text-[54px] text-[#F8FAFC]">
            Welcome back, <span className="text-[#C8FF00]">{data.user.name}</span>
          </h1>
          <p className="text-[13px] text-[#B4BCCB] mt-1">
            {data.user.title || "Competitor"}{" "}
            {data.user.organization ? `· ${data.user.organization}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!data.user.emailVerified && (
            <Button href="/verify-email" variant="accent" size="sm">
              Verify Email
            </Button>
          )}
          <Button href="/hackathons" variant="primary" size="sm">
            Explore Arenas
          </Button>
        </div>
      </div>

      {bannerMsg && (
        <div
          className={`mt-6 border px-4 py-3 text-[13px] ${
            bannerMsg.type === "ok"
              ? "border-[#C8FF00]/50 bg-[#C8FF00]/10 text-[#F8FAFC]"
              : "border-[#FF5500] bg-[#FF5500]/10 text-[#F8FAFC]"
          }`}
        >
          {bannerMsg.text}
        </div>
      )}

      {/* Workspace Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 border border-[#232734] bg-[#0D0F14] divide-y divide-[#232734]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`w-full px-4 py-3.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-[#C8FF00] text-[#07070A] font-semibold"
                    : "bg-[#0D0F14] text-[#F8FAFC] hover:bg-[#141720]"
                }`}
              >
                <span className="flex items-center gap-2.5 text-[13px]">
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                  {item.label}
                </span>
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={`font-mono text-[11px] px-1.5 py-0.5 tabular-num ${
                      active ? "bg-[#07070A] text-[#C8FF00]" : "bg-[#141720] text-[#C8FF00]"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 min-w-0">
          {/* TAB 1: OVERVIEW */}
          {tab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 border border-[#232734] divide-y md:divide-y-0 md:divide-x divide-[#232734] bg-[#0D0F14]">
                {[
                  { label: "Competitions", val: data.registrations.length, color: "text-[#C8FF00]" },
                  { label: "Active Squads", val: data.teams.length, color: "text-[#38BDF8]" },
                  { label: "Submissions", val: data.submissions.length, color: "text-[#FF5500]" },
                  { label: "Certificates", val: data.certificates.length, color: "text-[#F8FAFC]" },
                ].map((stat) => (
                  <div key={stat.label} className="p-5">
                    <p className="editorial-label">{stat.label}</p>
                    <p className={`arena-display text-[40px] mt-1 tabular-num ${stat.color}`}>
                      {String(stat.val).padStart(2, "0")}
                    </p>
                  </div>
                ))}
              </div>

              <section className="border border-[#232734] bg-[#0D0F14]">
                <div className="px-5 py-4 border-b border-[#232734] flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-[#F8FAFC]">
                    Upcoming Deadlines &amp; Registration Status
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab("hackathons")}
                    className="font-mono text-[11px] text-[#38BDF8] hover:text-[#C8FF00] cursor-pointer"
                  >
                    View all →
                  </button>
                </div>
                {upcomingDeadlines.length === 0 ? (
                  <div className="p-6 text-[13px] text-[#B4BCCB]">
                    No active upcoming competitions registered.{" "}
                    <Link href="/hackathons" className="text-[#C8FF00] underline">
                      Enter an arena
                    </Link>
                    .
                  </div>
                ) : (
                  <div className="divide-y divide-[#232734]">
                    {upcomingDeadlines.map((reg) => {
                      const hack = reg.hackathonId!;
                      const hasSub = data.submissions.find((s) => s.hackathonId?._id === hack._id);
                      return (
                        <div
                          key={reg._id}
                          className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <Link
                              href={`/hackathons/${hack.slug}`}
                              className="text-[15px] font-semibold text-[#F8FAFC] hover:text-[#C8FF00]"
                            >
                              {hack.title}
                            </Link>
                            <p className="font-mono text-[11px] text-[#7C8598] mt-1">
                              Reg deadline: {formatDate(hack.registrationDeadline)} · Event:{" "}
                              {formatDateRange(hack.startDate, hack.endDate)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <StatusTag tone="success">{reg.status}</StatusTag>
                            <StatusTag tone={hasSub ? "accent" : "muted"}>
                              {hasSub ? hasSub.status.replace("_", " ") : "not submitted"}
                            </StatusTag>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="border border-[#232734] bg-[#0D0F14]">
                <div className="px-5 py-4 border-b border-[#232734] flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold text-[#F8FAFC]">Recent Alerts</h2>
                  <button
                    type="button"
                    onClick={() => setTab("notifications")}
                    className="font-mono text-[11px] text-[#38BDF8] hover:text-[#C8FF00] cursor-pointer"
                  >
                    Manage →
                  </button>
                </div>
                {data.notifications.length === 0 ? (
                  <div className="p-6 text-[13px] text-[#7C8598]">No notifications yet.</div>
                ) : (
                  <div className="divide-y divide-[#232734]">
                    {data.notifications.slice(0, 4).map((n) => (
                      <div key={n._id} className="p-4 flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            {!n.read && <span className="w-1.5 h-1.5 bg-[#FF5500]" />}
                            <p className="text-[13px] font-semibold text-[#F8FAFC]">{n.title}</p>
                          </div>
                          <p className="text-[13px] text-[#B4BCCB] mt-0.5">{n.message}</p>
                        </div>
                        <span className="font-mono text-[11px] text-[#7C8598] shrink-0">
                          {formatDate(n.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 2: MY COMPETITIONS */}
          {tab === "hackathons" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="arena-display text-[34px] text-[#F8FAFC]">
                  My <span className="text-[#C8FF00]">competitions.</span>
                </h2>
                <Button href="/hackathons" variant="secondary" size="sm">
                  Find More Arenas
                </Button>
              </div>
              {data.registrations.length === 0 ? (
                <EmptyState
                  title="No competitions registered yet"
                  description="Explore live arenas and lock your slot individually or with a squad."
                  actionLabel="Explore Arenas"
                  actionHref="/hackathons"
                />
              ) : (
                <div className="border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
                  {data.registrations.map((reg) => {
                    const hack = reg.hackathonId;
                    if (!hack) return null;
                    const team = data.teams.find((t) => t.hackathonId?._id === hack._id);
                    const sub = data.submissions.find((s) => s.hackathonId?._id === hack._id);
                    return (
                      <div
                        key={reg._id}
                        className="p-6 flex flex-col md:flex-row justify-between gap-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <StatusTag dot tone="success">
                              {reg.status}
                            </StatusTag>
                            <StatusTag tone="muted">{reg.participationType}</StatusTag>
                            <span className="font-mono text-[11px] text-[#38BDF8]">
                              {hack.organizerName}
                            </span>
                          </div>
                          <Link
                            href={`/hackathons/${hack.slug}`}
                            className="arena-display text-[30px] text-[#F8FAFC] hover:text-[#C8FF00]"
                          >
                            {hack.title}
                          </Link>
                          <p className="text-[13px] text-[#B4BCCB] mt-1">
                            Dates: {formatDateRange(hack.startDate, hack.endDate)} · Prize:{" "}
                            <span className="text-[#C8FF00]">{hack.prizePool}</span> · Squad:{" "}
                            {team ? `${team.name} (${team.inviteCode})` : "Solo"}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
                          {!team && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setCreateHackId(hack._id);
                                setTab("teams");
                              }}
                            >
                              Create / Join Squad
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => {
                              if (sub) loadSubmissionIntoEditor(sub);
                              else {
                                setSubHackId(hack._id);
                                setTab("submissions");
                              }
                            }}
                          >
                            {sub ? "Edit Submission" : "Submit Project"}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MY SQUADS */}
          {tab === "teams" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <form
                  onSubmit={handleCreateTeam}
                  className="border border-[#232734] bg-[#0D0F14] p-6 space-y-4"
                >
                  <p className="editorial-label text-[#FF5500]">Create Squad</p>
                  <h3 className="arena-display text-[30px] text-[#F8FAFC]">
                    Create a new <span className="text-[#C8FF00]">team.</span>
                  </h3>
                  <div>
                    <label className="editorial-label block mb-1.5">Registered Arena</label>
                    <select
                      required
                      value={createHackId}
                      onChange={(e) => setCreateHackId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select hackathon...</option>
                      {data.registrations.map(
                        (r) =>
                          r.hackathonId && (
                            <option key={r.hackathonId._id} value={r.hackathonId._id}>
                              {r.hackathonId.title} (max {r.hackathonId.maxTeamSize})
                            </option>
                          )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="editorial-label block mb-1.5">Unique Team Name</label>
                    <input
                      type="text"
                      required
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g. Kernel Collective"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="editorial-label block mb-1.5">Target Track (Optional)</label>
                    <input
                      type="text"
                      value={teamTrack}
                      onChange={(e) => setTeamTrack(e.target.value)}
                      placeholder="Track 01"
                      className={inputClass}
                    />
                  </div>
                  <Button type="submit" variant="primary" size="md" className="w-full">
                    Create Team &amp; Generate Code
                  </Button>
                </form>

                <form
                  onSubmit={handleJoinTeam}
                  className="border border-[#232734] bg-[#141720] p-6 space-y-4"
                >
                  <p className="editorial-label text-[#38BDF8]">Join Squad</p>
                  <h3 className="arena-display text-[30px] text-[#F8FAFC]">
                    Join via <span className="text-[#FF5500]">invite code.</span>
                  </h3>
                  <div>
                    <label className="editorial-label block mb-1.5">Invitation Code</label>
                    <input
                      type="text"
                      required
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="HKR-XXXXXX"
                      className={`${inputClass} font-mono uppercase`}
                    />
                  </div>
                  <div>
                    <label className="editorial-label block mb-1.5">Your Role in Squad</label>
                    <input
                      type="text"
                      value={joinRole}
                      onChange={(e) => setJoinRole(e.target.value)}
                      placeholder="Systems / Frontend / ML"
                      className={inputClass}
                    />
                  </div>
                  <p className="text-[12px] text-[#7C8598]">
                    Squad capacity limits set by the hackathon organizer are enforced
                    automatically.
                  </p>
                  <Button type="submit" variant="secondary" size="md" className="w-full">
                    Join Squad Roster
                  </Button>
                </form>
              </div>

              <div className="space-y-4">
                <h2 className="arena-display text-[32px] text-[#F8FAFC]">Active Squad Rosters</h2>
                {data.teams.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="Not on any squad yet"
                    description="Create a squad above or enter an invitation code from a teammate."
                  />
                ) : (
                  data.teams.map((team) => {
                    const isLeader = team.leaderId === data.user.id;
                    return (
                      <div
                        key={team._id}
                        className="border border-[#232734] bg-[#0D0F14] p-6 space-y-5"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#232734] pb-4">
                          <div>
                            <p className="editorial-label text-[#38BDF8]">
                              {team.hackathonId?.title}
                            </p>
                            <h3 className="arena-display text-[32px] text-[#F8FAFC] mt-1">
                              {team.name}
                            </h3>
                            <p className="font-mono text-[12px] text-[#B4BCCB] mt-0.5">
                              Members: {team.members.length} / {team.maxSize}
                              {team.track ? ` · ${team.track}` : ""}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="border border-[#C8FF00]/40 bg-[#07070A] px-3 py-1.5 flex items-center gap-2">
                              <span className="font-mono text-[12px] font-bold text-[#C8FF00]">
                                {team.inviteCode}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(team.inviteCode);
                                  setCopiedCode(team._id);
                                  setTimeout(() => setCopiedCode(""), 1500);
                                }}
                                title="Copy invite code"
                                className="text-[#B4BCCB] hover:text-[#C8FF00] cursor-pointer"
                              >
                                {copiedCode === team._id ? (
                                  <Check className="w-3.5 h-3.5 text-[#C8FF00]" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                            {isLeader && (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  handleTeamAction(team._id, { action: "regenerate_code" })
                                }
                              >
                                <RefreshCw className="w-3.5 h-3.5" /> New Code
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="divide-y divide-[#232734] border border-[#232734] bg-[#07070A]">
                          {team.members.map((m) => (
                            <div
                              key={m._id}
                              className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-[14px] font-semibold text-[#F8FAFC]">
                                    {m.userId.name}
                                  </span>
                                  <StatusTag tone={m.role === "leader" ? "accent" : "muted"}>
                                    {m.role}
                                  </StatusTag>
                                </div>
                                <p className="text-[12px] text-[#7C8598]">
                                  {m.userId.email} · {m.contributionRole}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {isLeader && m.role !== "leader" && (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={() =>
                                        handleTeamAction(team._id, {
                                          action: "assign_leader",
                                          memberUserId: m.userId._id,
                                        })
                                      }
                                    >
                                      Make Leader
                                    </Button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleTeamAction(team._id, {
                                          action: "remove_member",
                                          memberUserId: m.userId._id,
                                        })
                                      }
                                      className="p-2 border border-[#232734] text-[#7C8598] hover:text-[#FF5500] cursor-pointer"
                                      title="Remove member"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {!isLeader && m.userId._id === data.user.id && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      handleTeamAction(team._id, {
                                        action: "remove_member",
                                        memberUserId: m.userId._id,
                                      })
                                    }
                                  >
                                    Leave Squad
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {isLeader && team.members.length < team.maxSize && (
                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <input
                              type="email"
                              value={inviteEmailMap[team._id] || ""}
                              onChange={(e) =>
                                setInviteEmailMap((prev) => ({
                                  ...prev,
                                  [team._id]: e.target.value,
                                }))
                              }
                              placeholder="Invite teammate by BuildAdda email..."
                              className="flex-1 border border-[#232734] bg-[#07070A] px-3 py-2 text-[13px] text-[#F8FAFC]"
                            />
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() =>
                                handleTeamAction(team._id, {
                                  action: "invite_email",
                                  email: inviteEmailMap[team._id] || "",
                                })
                              }
                            >
                              <UserPlus className="w-3.5 h-3.5" /> Send Invite
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 4: SUBMISSIONS */}
          {tab === "submissions" && (
            <div className="space-y-8">
              <form
                onSubmit={handleSubmitProject}
                className="border border-[#232734] bg-[#0D0F14] p-6 md:p-8 space-y-5"
              >
                <div className="border-b border-[#232734] pb-4">
                  <p className="editorial-label text-[#FF5500]">Project Deployment</p>
                  <h2 className="arena-display text-[32px] text-[#F8FAFC] mt-1">
                    Submit or update <span className="text-[#C8FF00]">your build.</span>
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="editorial-label block mb-1.5">Arena</label>
                    <select
                      required
                      value={subHackId}
                      onChange={(e) => setSubHackId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select registered hackathon...</option>
                      {data.registrations.map(
                        (r) =>
                          r.hackathonId && (
                            <option key={r.hackathonId._id} value={r.hackathonId._id}>
                              {r.hackathonId.title}
                            </option>
                          )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="editorial-label block mb-1.5">Project Name</label>
                    <input
                      type="text"
                      required
                      value={projName}
                      onChange={(e) => setProjName(e.target.value)}
                      placeholder="Project name"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="editorial-label block mb-1.5">Tagline</label>
                    <input
                      type="text"
                      value={projTagline}
                      onChange={(e) => setProjTagline(e.target.value)}
                      placeholder="One-sentence summary"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="editorial-label block mb-1.5">Track</label>
                    <input
                      type="text"
                      value={projTrack}
                      onChange={(e) => setProjTrack(e.target.value)}
                      placeholder="Track 01"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="editorial-label block mb-1.5">Problem Statement Code</label>
                    <input
                      type="text"
                      value={projProblem}
                      onChange={(e) => setProjProblem(e.target.value)}
                      placeholder="PS-01"
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                </div>

                <div>
                  <label className="editorial-label block mb-1.5">Technical Description</label>
                  <textarea
                    rows={4}
                    required
                    value={projDesc}
                    onChange={(e) => setProjDesc(e.target.value)}
                    placeholder="Explain architecture, problem solved, and verification steps..."
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="editorial-label block mb-1.5">GitHub Repository URL *</label>
                    <input
                      type="url"
                      required
                      value={projGithub}
                      onChange={(e) => setProjGithub(e.target.value)}
                      placeholder="https://github.com/org/repo"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="editorial-label block mb-1.5">Live Deployment URL</label>
                    <input
                      type="url"
                      value={projLive}
                      onChange={(e) => setProjLive(e.target.value)}
                      placeholder="https://app.yourdomain.dev"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="editorial-label block mb-1.5">Demo Video URL</label>
                    <input
                      type="url"
                      value={projVideo}
                      onChange={(e) => setProjVideo(e.target.value)}
                      placeholder="https://vimeo.com/..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="editorial-label block mb-1.5">Presentation PDF URL</label>
                    <input
                      type="url"
                      value={projDeck}
                      onChange={(e) => setProjDeck(e.target.value)}
                      placeholder="https://docs.../deck.pdf"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="editorial-label block mb-1.5">
                    Technologies Used (comma separated)
                  </label>
                  <input
                    type="text"
                    value={projTech}
                    onChange={(e) => setProjTech(e.target.value)}
                    placeholder="Next.js, TypeScript, MongoDB, Rust"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="editorial-label block mb-1.5">
                    Team Member Contributions (one per line: Name | Role | Contribution)
                  </label>
                  <textarea
                    rows={3}
                    value={projContrib}
                    onChange={(e) => setProjContrib(e.target.value)}
                    placeholder="Member Name | Role | Contribution summary"
                    className={`${inputClass} font-mono text-[12px]`}
                  />
                </div>

                <Button type="submit" disabled={savingSub} variant="primary" size="lg">
                  {savingSub ? "Submitting..." : "Save & Submit Project"}
                </Button>
              </form>

              <div className="space-y-4">
                <h3 className="arena-display text-[30px] text-[#F8FAFC]">Submitted Projects</h3>
                {data.submissions.length === 0 ? (
                  <EmptyState
                    icon={FolderGit2}
                    title="No submissions yet"
                    description="Complete the submission form above once you are registered for an arena."
                  />
                ) : (
                  <div className="border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
                    {data.submissions.map((sub) => (
                      <div
                        key={sub._id}
                        className="p-6 flex flex-col md:flex-row justify-between gap-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <StatusTag
                              tone={
                                sub.status === "evaluated"
                                  ? "success"
                                  : sub.status === "under_review"
                                    ? "accent"
                                    : "default"
                              }
                            >
                              {sub.status.replace("_", " ")}
                            </StatusTag>
                            <span className="font-mono text-[11px] text-[#38BDF8]">
                              {sub.hackathonId?.title}
                            </span>
                            {sub.teamId && (
                              <span className="font-mono text-[11px] text-[#7C8598]">
                                · Squad {sub.teamId.name}
                              </span>
                            )}
                          </div>
                          <h4 className="text-[18px] font-semibold text-[#F8FAFC]">
                            {sub.projectName}
                          </h4>
                          <p className="text-[13px] text-[#B4BCCB] mt-1">{sub.tagline}</p>
                          <div className="mt-2 flex flex-wrap gap-3 font-mono text-[11px]">
                            <a
                              href={sub.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="underline text-[#F8FAFC] hover:text-[#C8FF00]"
                            >
                              GitHub ↗
                            </a>
                            {sub.liveUrl && (
                              <a
                                href={sub.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="underline text-[#F8FAFC] hover:text-[#C8FF00]"
                              >
                                Live Demo ↗
                              </a>
                            )}
                            {sub.status === "evaluated" && (
                              <span className="text-[#C8FF00] font-bold">
                                Score: {sub.averageScore.toFixed(1)}/100
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 self-start md:self-center">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => loadSubmissionIntoEditor(sub)}
                          >
                            Edit
                          </Button>
                          {sub.hackathonId?.resultsPublished && (
                            <Button
                              size="sm"
                              variant="primary"
                              href={`/hackathons/${sub.hackathonId.slug}/results`}
                            >
                              Results
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: CERTIFICATES */}
          {tab === "certificates" && (
            <div className="space-y-4">
              <h2 className="arena-display text-[34px] text-[#F8FAFC]">
                Verified <span className="text-[#C8FF00]">certificates.</span>
              </h2>
              {data.certificates.length === 0 ? (
                <EmptyState
                  icon={Award}
                  title="No certificates issued yet"
                  description="Certificates are issued once an organizer publishes final arena results."
                />
              ) : (
                <div className="border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
                  {data.certificates.map((cert) => (
                    <div
                      key={cert._id}
                      className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <StatusTag tone={cert.type === "winner" ? "success" : "default"}>
                            {cert.type}
                          </StatusTag>
                          <span className="font-mono text-[11px] text-[#38BDF8]">
                            {cert.certificateId}
                          </span>
                        </div>
                        <h3 className="arena-display text-[30px] text-[#F8FAFC]">
                          {cert.awardTitle}
                        </h3>
                        <p className="text-[13px] text-[#B4BCCB] mt-0.5">
                          {cert.hackathonTitle} · Issued {formatDate(cert.issuedAt)}
                          {cert.projectName ? ` · Project: ${cert.projectName}` : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          href={`/verify/${cert.certificateId}`}
                        >
                          Verify Page
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => downloadCertificatePdf(cert)}
                        >
                          <Download className="w-3.5 h-3.5" /> Download PDF
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: NOTIFICATIONS */}
          {tab === "notifications" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="arena-display text-[34px] text-[#F8FAFC]">Notifications</h2>
                {unreadCount > 0 && (
                  <Button size="sm" variant="secondary" onClick={() => markNotificationsRead()}>
                    Mark all as read
                  </Button>
                )}
              </div>
              {data.notifications.length === 0 ? (
                <EmptyState
                  icon={Bell}
                  title="Inbox clear"
                  description="You have no notifications right now."
                />
              ) : (
                <div className="border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
                  {data.notifications.map((n) => (
                    <div
                      key={n._id}
                      className={`p-5 flex items-start justify-between gap-4 ${
                        n.read ? "bg-[#0D0F14]" : "bg-[#FF5500]/10"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          {!n.read && <span className="w-1.5 h-1.5 bg-[#FF5500]" />}
                          <h3 className="text-[14px] font-semibold text-[#F8FAFC]">{n.title}</h3>
                          <StatusTag tone="muted">{n.type}</StatusTag>
                        </div>
                        <p className="text-[13px] text-[#B4BCCB] mt-1">{n.message}</p>
                        <p className="font-mono text-[11px] text-[#7C8598] mt-1.5">
                          {formatDate(n.createdAt)}
                        </p>
                      </div>
                      {!n.read && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => markNotificationsRead(n._id)}
                        >
                          Mark Read
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 7: PROFILE SETTINGS */}
          {tab === "settings" && (
            <form
              onSubmit={handleSaveProfile}
              className="border border-[#232734] bg-[#0D0F14] p-6 md:p-8 space-y-5"
            >
              <div className="border-b border-[#232734] pb-4 flex items-center justify-between">
                <div>
                  <p className="editorial-label text-[#FF5500]">Profile Settings</p>
                  <h2 className="arena-display text-[32px] text-[#F8FAFC] mt-1">
                    Builder <span className="text-[#C8FF00]">details.</span>
                  </h2>
                </div>
                <StatusTag tone={data.user.emailVerified ? "success" : "accent"}>
                  {data.user.emailVerified ? "Email Verified" : "Unverified"}
                </StatusTag>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="editorial-label block mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="editorial-label block mb-1.5">Role / Title</label>
                  <input
                    type="text"
                    value={profTitle}
                    onChange={(e) => setProfTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="editorial-label block mb-1.5">Organization / University</label>
                <input
                  type="text"
                  value={profOrg}
                  onChange={(e) => setProfOrg(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="editorial-label block mb-1.5">Skills (comma separated)</label>
                <input
                  type="text"
                  value={profSkills}
                  onChange={(e) => setProfSkills(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="editorial-label block mb-1.5">Bio</label>
                <textarea
                  rows={3}
                  value={profBio}
                  onChange={(e) => setProfBio(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="editorial-label block mb-1.5">GitHub URL</label>
                  <input
                    type="url"
                    value={profGithub}
                    onChange={(e) => setProfGithub(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="editorial-label block mb-1.5">Portfolio URL</label>
                  <input
                    type="url"
                    value={profPortfolio}
                    onChange={(e) => setProfPortfolio(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" size="md">
                Save Profile Changes
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
