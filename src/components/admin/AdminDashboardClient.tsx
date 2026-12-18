"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  CheckCircle2,
  Flag,
  FolderKanban,
  Settings,
  Shield,
  Tag,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusTag } from "@/components/ui/StatusTag";
import { AnalyticsChart } from "@/components/ui/AnalyticsChart";
import { formatDate } from "@/lib/utils";

type AdminTab = "activity" | "events" | "users" | "reports" | "categories" | "settings";

interface AdminProps {
  initialData: {
    users: Array<{
      _id: string;
      name: string;
      email: string;
      role: "participant" | "organizer" | "judge" | "admin";
      emailVerified: boolean;
      organization: string;
      status: "active" | "suspended";
      createdAt: string;
    }>;
    hackathons: Array<{
      _id: string;
      title: string;
      slug: string;
      organizerName: string;
      status: string;
      mode: string;
      prizePool: string;
      featured: boolean;
      registrationsCount: number;
      startDate: string;
    }>;
    reports: Array<{
      _id: string;
      reason: string;
      details: string;
      status: "open" | "resolved" | "dismissed";
      createdAt: string;
      hackathonId: { title: string; slug: string } | null;
      reporterId: { name: string; email: string } | null;
    }>;
    categories: Array<{
      _id: string;
      name: string;
      slug: string;
      description: string;
    }>;
    settings: {
      platformName: string;
      tagline: string;
      requireHackathonApproval: boolean;
      allowPublicRegistration: boolean;
      maintenanceMode: boolean;
      supportEmail: string;
    } | null;
    activity: {
      usersCount: number;
      organizersCount: number;
      hackathonsCount: number;
      pendingApprovals: number;
      registrationsCount: number;
      submissionsCount: number;
      certificatesCount: number;
      openReportsCount: number;
    };
  };
}

export function AdminDashboardClient({ initialData }: AdminProps) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState<AdminTab>("activity");
  const [notice, setNotice] = useState("");

  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const [platformName, setPlatformName] = useState(data.settings?.platformName || "BuildAdda");
  const [tagline, setTagline] = useState(
    data.settings?.tagline || "Where builders become innovators."
  );
  const [requireApproval, setRequireApproval] = useState(
    data.settings?.requireHackathonApproval ?? true
  );
  const [allowReg, setAllowReg] = useState(data.settings?.allowPublicRegistration ?? true);
  const [maintenance, setMaintenance] = useState(data.settings?.maintenanceMode ?? false);
  const [supportEmail, setSupportEmail] = useState(
    data.settings?.supportEmail || "ops@buildadda.dev"
  );

  async function refreshAdmin() {
    const res = await fetch("/api/admin", { cache: "no-store" });
    if (res.ok) {
      setData(await res.json());
    }
    router.refresh();
  }

  async function runAction(payload: Record<string, unknown>, message: string) {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice(json.error || "Operation failed.");
      return;
    }
    setNotice(message);
    await refreshAdmin();
  }

  const tabs: { key: AdminTab; label: string; badge?: number; icon: React.ElementType }[] = [
    { key: "activity", label: "Platform Activity", icon: Activity },
    {
      key: "events",
      label: "Arena Approvals",
      badge: data.activity.pendingApprovals,
      icon: FolderKanban,
    },
    { key: "users", label: "Users & Organizers", icon: Users },
    {
      key: "reports",
      label: "Reported Events",
      badge: data.activity.openReportsCount,
      icon: Flag,
    },
    { key: "categories", label: "Categories", icon: Tag },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  const activityChartData = [
    { label: "Users", value: data.activity.usersCount },
    { label: "Organizers", value: data.activity.organizersCount },
    { label: "Hackathons", value: data.activity.hackathonsCount },
    { label: "Registrations", value: data.activity.registrationsCount },
    { label: "Submissions", value: data.activity.submissionsCount },
    { label: "Certificates", value: data.activity.certificatesCount },
  ];

  const inputClass =
    "w-full border border-[#232734] bg-[#07070A] px-3 py-2 text-[13px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none";

  return (
    <div className="max-w-[1320px] mx-auto w-full px-5 md:px-10 py-10 md:py-14">
      <div className="pb-8 border-b border-[#232734] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="editorial-label text-[#FF5500] flex items-center gap-2 mb-2">
            <Shield className="w-3.5 h-3.5 text-[#C8FF00]" /> Platform Governance
          </p>
          <h1 className="arena-display text-[42px] md:text-[54px] text-[#F8FAFC]">
            Administrator <span className="text-[#C8FF00]">control plane.</span>
          </h1>
        </div>
        <Button href="/organizer" variant="secondary" size="sm">
          Open Organizer Console
        </Button>
      </div>

      {notice && (
        <div className="mt-6 border border-[#C8FF00]/50 bg-[#C8FF00]/10 px-4 py-3 text-[13px] text-[#F8FAFC]">
          {notice}
        </div>
      )}

      <div className="mt-6 border-b border-[#232734] flex flex-wrap gap-1">
        {tabs.map((t) => {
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
              {t.badge !== undefined && t.badge > 0 && (
                <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#FF5500] text-[#FFFFFF]">
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PLATFORM ACTIVITY */}
      {tab === "activity" && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 border border-[#232734] divide-y md:divide-y-0 md:divide-x divide-[#232734] bg-[#0D0F14]">
            {[
              { label: "Total Users", val: data.activity.usersCount, color: "text-[#F8FAFC]" },
              {
                label: "Pending Approvals",
                val: data.activity.pendingApprovals,
                color: "text-[#FF5500]",
              },
              {
                label: "Open Reports",
                val: data.activity.openReportsCount,
                color: "text-[#38BDF8]",
              },
              {
                label: "Certificates Issued",
                val: data.activity.certificatesCount,
                color: "text-[#C8FF00]",
              },
            ].map((s) => (
              <div key={s.label} className="p-5">
                <p className="editorial-label">{s.label}</p>
                <p className={`arena-display text-[40px] mt-1 tabular-num ${s.color}`}>{s.val}</p>
              </div>
            ))}
          </div>

          <AnalyticsChart
            title="Ecosystem Volume Across Entities"
            subtitle="Live MongoDB Collection Counts"
            data={activityChartData}
          />
        </div>
      )}

      {/* TAB 2: HACKATHON APPROVALS */}
      {tab === "events" && (
        <div className="mt-8 border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
          {data.hackathons.map((h) => (
            <div
              key={h._id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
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
                  {h.featured && <StatusTag tone="warning">Featured</StatusTag>}
                  <span className="font-mono text-[11px] text-[#38BDF8]">{h.organizerName}</span>
                </div>
                <Link
                  href={`/hackathons/${h.slug}`}
                  className="text-[16px] font-semibold text-[#F8FAFC] hover:text-[#C8FF00]"
                >
                  {h.title}
                </Link>
                <p className="font-mono text-[11px] text-[#7C8598] mt-0.5">
                  {h.mode} · {h.prizePool} · Starts {formatDate(h.startDate)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {h.status !== "approved" && h.status !== "completed" && (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() =>
                      runAction(
                        { action: "approve_hackathon", hackathonId: h._id },
                        `Approved "${h.title}".`
                      )
                    }
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </Button>
                )}
                {h.status !== "rejected" && h.status !== "completed" && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      runAction(
                        { action: "reject_hackathon", hackathonId: h._id },
                        `Rejected "${h.title}".`
                      )
                    }
                  >
                    Reject
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    runAction(
                      { action: "toggle_featured", hackathonId: h._id },
                      `Toggled featured flag for "${h.title}".`
                    )
                  }
                >
                  {h.featured ? "Unfeature" : "Feature"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: USERS & ORGANIZERS */}
      {tab === "users" && (
        <div className="mt-8 border border-[#232734] bg-[#0D0F14] overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#141720] border-b border-[#232734] editorial-label">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Organization</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Governance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232734]">
              {data.users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#F8FAFC]">{u.name}</div>
                    <div className="font-mono text-[11px] text-[#7C8598]">{u.email}</div>
                  </td>
                  <td className="py-3.5 px-4 text-[#B4BCCB]">{u.organization || "—"}</td>
                  <td className="py-3.5 px-4">
                    <select
                      value={u.role}
                      onChange={(e) =>
                        runAction(
                          { action: "update_user", userId: u._id, role: e.target.value },
                          `Updated ${u.name}'s role to ${e.target.value}.`
                        )
                      }
                      className="border border-[#232734] bg-[#07070A] px-2 py-1 text-[12px] text-[#F8FAFC]"
                    >
                      <option value="participant">Participant</option>
                      <option value="organizer">Organizer</option>
                      <option value="judge">Judge</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusTag tone={u.status === "active" ? "success" : "accent"}>
                      {u.status}
                    </StatusTag>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        runAction(
                          {
                            action: "update_user",
                            userId: u._id,
                            status: u.status === "active" ? "suspended" : "active",
                          },
                          `${u.name} status updated.`
                        )
                      }
                    >
                      {u.status === "active" ? "Suspend" : "Activate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: REPORTED EVENTS */}
      {tab === "reports" && (
        <div className="mt-8 border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
          {data.reports.length === 0 ? (
            <div className="p-6 text-[13px] text-[#7C8598]">No event reports filed.</div>
          ) : (
            data.reports.map((rep) => (
              <div
                key={rep._id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <StatusTag tone={rep.status === "open" ? "accent" : "success"}>
                      {rep.status}
                    </StatusTag>
                    <span className="font-mono text-[11px] text-[#38BDF8]">
                      {rep.hackathonId?.title || "Event"}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-semibold text-[#F8FAFC]">{rep.reason}</h3>
                  <p className="text-[13px] text-[#B4BCCB] mt-1">{rep.details}</p>
                  <p className="font-mono text-[11px] text-[#7C8598] mt-1">
                    Reported by {rep.reporterId?.name || "Anonymous"} · {formatDate(rep.createdAt)}
                  </p>
                </div>
                {rep.status === "open" && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() =>
                        runAction(
                          { action: "resolve_report", reportId: rep._id, status: "resolved" },
                          "Report marked resolved."
                        )
                      }
                    >
                      Resolve
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        runAction(
                          { action: "resolve_report", reportId: rep._id, status: "dismissed" },
                          "Report dismissed."
                        )
                      }
                    >
                      Dismiss
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: CATEGORIES */}
      {tab === "categories" && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await runAction(
                { action: "add_category", name: catName, description: catDesc },
                `Category "${catName}" added.`
              );
              setCatName("");
              setCatDesc("");
            }}
            className="md:col-span-5 border border-[#232734] bg-[#0D0F14] p-6 space-y-4"
          >
            <p className="editorial-label text-[#FF5500]">Add Discipline</p>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Category name"
              className={inputClass}
            />
            <textarea
              rows={2}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Short description"
              className={inputClass}
            />
            <Button type="submit" variant="primary" size="sm">
              Create Category
            </Button>
          </form>

          <div className="md:col-span-7 border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
            {data.categories.map((c) => (
              <div key={c._id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[14px] font-semibold text-[#F8FAFC]">{c.name}</div>
                  <div className="text-[12px] text-[#B4BCCB]">{c.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    runAction(
                      { action: "delete_category", categoryId: c._id },
                      `Deleted category "${c.name}".`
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
      )}

      {/* TAB 6: SETTINGS */}
      {tab === "settings" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              {
                action: "update_settings",
                platformName,
                tagline,
                requireHackathonApproval: requireApproval,
                allowPublicRegistration: allowReg,
                maintenanceMode: maintenance,
                supportEmail,
              },
              "Platform settings updated."
            );
          }}
          className="mt-8 max-w-2xl border border-[#232734] bg-[#0D0F14] p-6 md:p-8 space-y-5"
        >
          <p className="editorial-label text-[#38BDF8]">Global Configuration</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="editorial-label block mb-1.5">Platform Name</label>
              <input
                type="text"
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="editorial-label block mb-1.5">Support Email</label>
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="editorial-label block mb-1.5">Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-[#232734]">
            {[
              {
                label: "Require Admin Approval before new hackathons go live",
                checked: requireApproval,
                set: setRequireApproval,
              },
              {
                label: "Allow public builder & organizer signups",
                checked: allowReg,
                set: setAllowReg,
              },
              {
                label: "Maintenance mode notice",
                checked: maintenance,
                set: setMaintenance,
              },
            ].map((toggle) => (
              <label
                key={toggle.label}
                className="flex items-center gap-3 text-[13px] text-[#F8FAFC] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={toggle.checked}
                  onChange={(e) => toggle.set(e.target.checked)}
                  className="w-4 h-4 accent-[#C8FF00]"
                />
                <span>{toggle.label}</span>
              </label>
            ))}
          </div>

          <Button type="submit" variant="primary">
            Save Platform Settings
          </Button>
        </form>
      )}
    </div>
  );
}
