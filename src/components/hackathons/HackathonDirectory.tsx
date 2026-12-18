"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ArrowUpRight, RotateCcw, Flame, Clock, Sparkles } from "lucide-react";
import { StatusTag } from "@/components/ui/StatusTag";
import { EmptyState } from "@/components/ui/EmptyState";
import { Countdown } from "@/components/ui/Countdown";
import { formatDate, formatDateRange, getRegistrationStatus } from "@/lib/utils";

export interface HackathonListItem {
  _id: string;
  title: string;
  slug: string;
  tagline: string;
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
  registrationsCount: number;
  resultsPublished: boolean;
  featured?: boolean;
}

interface HackathonDirectoryProps {
  initialHackathons: HackathonListItem[];
  technologies: string[];
  categories: string[];
  initialCategory?: string;
}

export function HackathonDirectory({
  initialHackathons,
  technologies,
  categories,
  initialCategory = "all",
}: HackathonDirectoryProps) {
  const [hackathons, setHackathons] = useState<HackathonListItem[]>(initialHackathons);
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState("");
  const [mode, setMode] = useState("all");
  const [tech, setTech] = useState("all");
  const [category, setCategory] = useState(initialCategory || "all");
  const [minPrize, setMinPrize] = useState("0");
  const [regStatus, setRegStatus] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [sort, setSort] = useState("upcoming");

  const fetchFiltered = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (mode !== "all") params.set("mode", mode);
      if (tech !== "all") params.set("tech", tech);
      if (category !== "all") params.set("category", category);
      if (minPrize !== "0") params.set("minPrize", minPrize);
      if (regStatus !== "all") params.set("regStatus", regStatus);
      if (dateFilter !== "all") params.set("dateFilter", dateFilter);
      if (difficulty !== "all") params.set("difficulty", difficulty);
      params.set("sort", sort);

      const res = await fetch(`/api/hackathons?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setHackathons(data.hackathons || []);
      }
    } finally {
      setLoading(false);
    }
  }, [q, mode, tech, category, minPrize, regStatus, dateFilter, difficulty, sort]);

  useEffect(() => {
    const delay = q.trim() ? 150 : 0;
    const timer = setTimeout(() => {
      fetchFiltered();
    }, delay);
    return () => clearTimeout(timer);
  }, [fetchFiltered, q]);

  function resetAll() {
    setQ("");
    setMode("all");
    setTech("all");
    setCategory("all");
    setMinPrize("0");
    setRegStatus("all");
    setDateFilter("all");
    setDifficulty("all");
    setSort("upcoming");
  }

  function applyQuickPreset(preset: "all" | "trending" | "closing" | "newest") {
    resetAll();
    if (preset === "trending") setSort("popular");
    if (preset === "closing") setRegStatus("closing_soon");
    if (preset === "newest") setSort("newest");
  }

  return (
    <div className="space-y-8">
      {/* Quick Arena Spotlight Presets */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => applyQuickPreset("all")}
          className={`px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
            sort === "upcoming" && regStatus === "all"
              ? "bg-[#C8FF00] text-[#07070A] border-[#C8FF00] font-bold"
              : "bg-[#0D0F14] text-[#B4BCCB] border-[#232734] hover:border-[#C8FF00]"
          }`}
        >
          All Arenas
        </button>
        <button
          type="button"
          onClick={() => applyQuickPreset("trending")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
            sort === "popular"
              ? "bg-[#FF5500] text-[#FFFFFF] border-[#FF5500] font-bold"
              : "bg-[#0D0F14] text-[#B4BCCB] border-[#232734] hover:border-[#FF5500]"
          }`}
        >
          <Flame className="w-3.5 h-3.5" /> Trending Arenas
        </button>
        <button
          type="button"
          onClick={() => applyQuickPreset("closing")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
            regStatus === "closing_soon"
              ? "bg-[#FF5500] text-[#FFFFFF] border-[#FF5500] font-bold"
              : "bg-[#0D0F14] text-[#B4BCCB] border-[#232734] hover:border-[#FF5500]"
          }`}
        >
          <Clock className="w-3.5 h-3.5" /> Closing Soon
        </button>
        <button
          type="button"
          onClick={() => applyQuickPreset("newest")}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
            sort === "newest"
              ? "bg-[#38BDF8] text-[#07070A] border-[#38BDF8] font-bold"
              : "bg-[#0D0F14] text-[#B4BCCB] border-[#232734] hover:border-[#38BDF8]"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Recently Announced
        </button>
      </div>

      {/* Tactical Search + Filter Command Bar */}
      <div className="border border-[#232734] bg-[#0D0F14] p-4 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-[#7C8598] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search arenas, sponsors, categories, or stack..."
              className="w-full border border-[#232734] bg-[#07070A] pl-10 pr-4 py-2.5 text-[14px] text-[#F8FAFC] placeholder:text-[#7C8598] focus:border-[#C8FF00] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <label htmlFor="sort-select" className="editorial-label shrink-0">
              Sort
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full border border-[#232734] bg-[#07070A] px-3 py-2.5 text-[13px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
            >
              <option value="upcoming">Upcoming First</option>
              <option value="popular">Most Popular</option>
              <option value="newest">Newest Listed</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-3">
            <span className="font-mono text-[12px] text-[#C8FF00] tabular-num">
              {loading ? "Syncing..." : `${hackathons.length} events`}
            </span>
            <button
              type="button"
              onClick={resetAll}
              title="Reset filters"
              className="inline-flex items-center gap-1 text-[12px] font-mono text-[#B4BCCB] hover:text-[#FF5500] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* 7-Facet Filter Matrix */}
        <div className="mt-4 pt-4 border-t border-[#232734] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          <div>
            <label className="editorial-label block mb-1">Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full border border-[#232734] bg-[#141720] px-2.5 py-2 text-[12px] text-[#F8FAFC]"
            >
              <option value="all">All Modes</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>

          <div>
            <label className="editorial-label block mb-1">Technology</label>
            <select
              value={tech}
              onChange={(e) => setTech(e.target.value)}
              className="w-full border border-[#232734] bg-[#141720] px-2.5 py-2 text-[12px] text-[#F8FAFC]"
            >
              <option value="all">All Tech</option>
              {technologies.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="editorial-label block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#232734] bg-[#141720] px-2.5 py-2 text-[12px] text-[#F8FAFC]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="editorial-label block mb-1">Prize Pool</label>
            <select
              value={minPrize}
              onChange={(e) => setMinPrize(e.target.value)}
              className="w-full border border-[#232734] bg-[#141720] px-2.5 py-2 text-[12px] text-[#F8FAFC]"
            >
              <option value="0">Any Pool</option>
              <option value="10000">$10,000+</option>
              <option value="25000">$25,000+</option>
              <option value="40000">$40,000+</option>
            </select>
          </div>

          <div>
            <label className="editorial-label block mb-1">Registration</label>
            <select
              value={regStatus}
              onChange={(e) => setRegStatus(e.target.value)}
              className="w-full border border-[#232734] bg-[#141720] px-2.5 py-2 text-[12px] text-[#F8FAFC]"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="closing_soon">Closing Soon</option>
              <option value="closed">Closed</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="editorial-label block mb-1">Event Date</label>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full border border-[#232734] bg-[#141720] px-2.5 py-2 text-[12px] text-[#F8FAFC]"
            >
              <option value="all">Any Time</option>
              <option value="upcoming">Upcoming</option>
              <option value="this_month">Next 30 Days</option>
              <option value="past">Past / Archived</option>
            </select>
          </div>

          <div>
            <label className="editorial-label block mb-1">Level</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full border border-[#232734] bg-[#141720] px-2.5 py-2 text-[12px] text-[#F8FAFC]"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {/* Arena Showcases */}
      {hackathons.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontal}
          label="00 // NO HACKATHONS"
          title="No hackathons available yet."
          description={
            q || mode !== "all" || tech !== "all" || category !== "all" || minPrize !== "0" || regStatus !== "all" || dateFilter !== "all" || difficulty !== "all"
              ? "Adjust your technology, difficulty, or date filters to view more hackathons."
              : "No approved hackathons are listed yet. Create a participant account or check back soon for upcoming launches."
          }
          actionLabel={
            q || mode !== "all" || tech !== "all" || category !== "all" || minPrize !== "0" || regStatus !== "all" || dateFilter !== "all" || difficulty !== "all"
              ? "Clear All Filters"
              : "Participant Sign Up"
          }
          onAction={
            q || mode !== "all" || tech !== "all" || category !== "all" || minPrize !== "0" || regStatus !== "all" || dateFilter !== "all" || difficulty !== "all"
              ? resetAll
              : undefined
          }
          actionHref={
            q || mode !== "all" || tech !== "all" || category !== "all" || minPrize !== "0" || regStatus !== "all" || dateFilter !== "all" || difficulty !== "all"
              ? undefined
              : "/register"
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {hackathons.map((hack) => {
            const regState = getRegistrationStatus(hack.registrationDeadline, hack.endDate);
            const tone =
              regState.key === "open"
                ? "success"
                : regState.key === "closing_soon"
                  ? "accent"
                  : "muted";

            return (
              <article
                key={hack._id}
                className="group border border-[#232734] bg-[#0D0F14] hover:border-[#C8FF00] transition-colors flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="relative h-52 bg-[#07070A] overflow-hidden border-b border-[#232734]">
                    <Link href={`/hackathons/${hack.slug}`}>
                      <img
                        src={hack.bannerUrl || "/banners/systems-grid.svg"}
                        alt={hack.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </Link>
                    <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
                      <StatusTag dot tone={tone}>
                        {regState.label}
                      </StatusTag>
                      <StatusTag tone="default">{hack.mode}</StatusTag>
                      <StatusTag tone="warning">{hack.difficulty}</StatusTag>
                    </div>
                    <div className="absolute bottom-3.5 right-3.5 bg-[#07070A]/92 border border-[#232734] px-3 py-1.5 text-right">
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#7C8598] block">
                        PRIZE POOL
                      </span>
                      <span className="arena-display text-[26px] text-[#C8FF00] tabular-num">
                        {hack.prizePool}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#38BDF8]">
                        {hack.organizerName}
                      </span>
                      <span className="font-mono text-[11px] text-[#7C8598]">
                        {hack.registrationsCount} builders
                      </span>
                    </div>

                    <Link href={`/hackathons/${hack.slug}`}>
                      <h2 className="arena-display text-[32px] text-[#F8FAFC] group-hover:text-[#C8FF00] transition-colors">
                        {hack.title}
                      </h2>
                    </Link>

                    <p className="mt-2 text-[14px] text-[#B4BCCB] leading-relaxed">
                      {hack.tagline}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(hack.technologies || []).slice(0, 5).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 font-mono text-[10px] uppercase bg-[#141720] border border-[#232734] text-[#B4BCCB]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    {regState.key !== "completed" && regState.key !== "closed" && (
                      <div className="mt-5">
                        <Countdown
                          targetDate={hack.registrationDeadline}
                          label="Deadline Countdown"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-[#232734] bg-[#07070A] flex flex-wrap items-center justify-between gap-3">
                  <div className="font-mono text-[11px] text-[#7C8598]">
                    <span>{formatDateRange(hack.startDate, hack.endDate)}</span>
                    <span className="mx-2">·</span>
                    <span>Reg by {formatDate(hack.registrationDeadline)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {hack.resultsPublished && (
                      <Link
                        href={`/hackathons/${hack.slug}/results`}
                        className="px-3 py-2 font-mono text-[11px] uppercase border border-[#363C50] text-[#F8FAFC] hover:border-[#38BDF8]"
                      >
                        Results
                      </Link>
                    )}
                    <Link
                      href={`/hackathons/${hack.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[12px] font-bold uppercase tracking-[0.06em] bg-[#C8FF00] text-[#07070A] hover:bg-[#FF5500] hover:text-[#FFFFFF] transition-colors arena-cut-sm"
                    >
                      <span>Join Now</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
