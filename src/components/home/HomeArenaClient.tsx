"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Cpu,
  Flame,
  Layers,
  Shield,
  Sparkles,
  Terminal,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusTag } from "@/components/ui/StatusTag";
import { Countdown } from "@/components/ui/Countdown";
import { SectionHeader } from "@/components/ui/SectionHeading";
import {
  AnimatedNumber,
  Hero3DArenaCore,
  MagneticWrapper,
  Reveal,
} from "@/components/motion/ArenaMotion";
import { formatDate, formatDateRange, getRegistrationStatus } from "@/lib/utils";

interface HomeHackathon {
  _id: string;
  title: string;
  slug: string;
  tagline: string;
  bannerUrl: string;
  organizerName: string;
  status: string;
  mode: string;
  difficulty: string;
  categories: string[];
  technologies: string[];
  prizePool: string;
  prizePoolAmount: number;
  registrationDeadline: string;
  startDate: string;
  endDate: string;
  registrationsCount: number;
}

interface HomeCategory {
  _id: string;
  name: string;
  description: string;
  count: number;
}

interface HomeWinner {
  _id: string;
  projectName: string;
  tagline: string;
  track: string;
  technologies: string[];
  averageScore: number;
  rank?: number;
  awardTitle?: string;
  githubUrl: string;
  hackathonTitle: string;
  hackathonSlug: string;
}

interface HomeArenaClientProps {
  upcomingHackathons: HomeHackathon[];
  allCount: number;
  totalPrizePool: number;
  builderCount: number;
  evaluatedCount: number;
  totalSubmissions: number;
  categories: HomeCategory[];
  winners: HomeWinner[];
  marqueeItems: string[];
}

const arenaBenefits = [
  {
    code: "PERK // 01",
    title: "High-Stakes Prize Pools",
    detail: "Compete for cash grants, cloud compute credits, and hardware bounties across specialized tracks.",
    icon: Trophy,
    accent: "text-[#C8FF00]",
  },
  {
    code: "PERK // 02",
    title: "Elite Builder Network",
    detail: "Team up with top student engineers, designers, and systems hackers across universities worldwide.",
    icon: Users,
    accent: "text-[#38BDF8]",
  },
  {
    code: "PERK // 03",
    title: "Principal Mentorship",
    detail: "Get direct architecture feedback and live office hours from staff engineers and technical judges.",
    icon: Terminal,
    accent: "text-[#FF5500]",
  },
  {
    code: "PERK // 04",
    title: "Proof Over Resumes",
    detail: "Graduate with shipped repositories, scored rubrics, and cryptographically verifiable certificates.",
    icon: Shield,
    accent: "text-[#C8FF00]",
  },
];

const timelineStages = [
  {
    step: "01",
    title: "Register",
    desc: "Lock your slot in seconds—solo or with a track focus—and enter the competition roster.",
  },
  {
    step: "02",
    title: "Squad Up",
    desc: "Create a named team, generate an invite code, and recruit engineers & designers.",
  },
  {
    step: "03",
    title: "Build & Ship",
    desc: "Sprint against real problem statements with live mentor office hours and schedule alerts.",
  },
  {
    step: "04",
    title: "Submit",
    desc: "Ship your GitHub repo, live deployment, demo video, and architecture deck before lock.",
  },
  {
    step: "05",
    title: "Win & Certify",
    desc: "Get scored on weighted rubrics, climb the leaderboard, and claim verified PDF awards.",
  },
];

const categoryIcons: Record<string, React.ElementType> = {
  "AI & Agents": Cpu,
  "Developer Infrastructure": Terminal,
  "Climate & Civic Tech": Layers,
  "Fintech & Cryptography": Shield,
  "Design Systems & HCI": Sparkles,
  "Hardware & Edge IoT": Flame,
};

export function HomeArenaClient({
  upcomingHackathons,
  allCount,
  totalPrizePool,
  builderCount,
  evaluatedCount,
  totalSubmissions,
  categories,
  winners,
  marqueeItems,
}: HomeArenaClientProps) {
  const [selectedCatName, setSelectedCatName] = useState(categories[0]?.name || "AI & Agents");
  const activeCategory =
    categories.find((c) => c.name === selectedCatName) || categories[0] || null;
  const heroHack = upcomingHackathons[0];

  return (
    <main className="flex-1">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#232734] bg-[#07070A]">
        <div className="absolute inset-0 arena-grid-bg opacity-65 pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 20% 20%, rgba(255,85,0,0.13) 0%, transparent 65%), radial-gradient(ellipse 50% 50% at 85% 30%, rgba(200,255,0,0.08) 0%, transparent 65%)",
          }}
        />

        <div className="relative max-w-[1320px] mx-auto px-5 md:px-10 pt-12 md:pt-20 pb-14 md:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2.5 border border-[#363C50] bg-[#0D0F14] px-3.5 py-1.5 mb-6"
              >
                <span className="w-2 h-2 bg-[#FF5500] animate-pulse" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F8FAFC]">
                  GLOBAL BUILDER ARENA // SEASON 2026
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08 }}
                className="arena-display text-[56px] sm:text-[74px] lg:text-[92px] text-[#F8FAFC]"
              >
                THINK BIG.
                <br />
                BUILD BOLD.
                <br />
                <span className="text-[#C8FF00]">BREAK LIMITS.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16 }}
                className="mt-6 text-[16px] md:text-[18px] leading-relaxed text-[#B4BCCB] max-w-xl"
              >
                Compete in high-intensity engineering hackathons, recruit your squad, ship
                production-grade technology under pressure, and claim prizes and verified
                championship credentials.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24 }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                <MagneticWrapper>
                  <Button href="/hackathons" variant="primary" size="lg">
                    <Zap className="w-4 h-4" />
                    <span>Explore Hackathons</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </MagneticWrapper>
                <MagneticWrapper strength={0.14}>
                  <Button href="/organizer" variant="secondary" size="lg">
                    <span>Host a Hackathon</span>
                  </Button>
                </MagneticWrapper>
              </motion.div>

              {/* Animated Live Stats Strip in Hero */}
              <div className="mt-12 pt-8 border-t border-[#232734] grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <p className="editorial-label text-[#7C8598]">Prize Pools</p>
                  <p className="arena-display text-[32px] md:text-[38px] text-[#C8FF00] mt-1">
                    <AnimatedNumber target={totalPrizePool} prefix="$" />
                  </p>
                </div>
                <div>
                  <p className="editorial-label text-[#7C8598]">Active Arenas</p>
                  <p className="arena-display text-[32px] md:text-[38px] text-[#F8FAFC] mt-1">
                    <AnimatedNumber target={allCount} />
                  </p>
                </div>
                <div>
                  <p className="editorial-label text-[#7C8598]">Competitors</p>
                  <p className="arena-display text-[32px] md:text-[38px] text-[#FF5500] mt-1">
                    <AnimatedNumber target={builderCount} />
                  </p>
                </div>
                <div>
                  <p className="editorial-label text-[#7C8598]">Evaluated</p>
                  <p className="arena-display text-[32px] md:text-[38px] text-[#38BDF8] mt-1">
                    {evaluatedCount}/{totalSubmissions}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Visual Arena Core + Next Sprint HUD */}
            <div className="lg:col-span-5 space-y-4">
              <Hero3DArenaCore
                activeEventTitle={heroHack?.title || "HACKORA ARENA"}
                prizePool={heroHack?.prizePool || "$50,000"}
                builderCount={heroHack?.registrationsCount || builderCount}
              />
              {heroHack && (
                <div className="border border-[#232734] bg-[#0D0F14] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FF5500]">
                      NEXT SPRINT LOCK // {heroHack.mode.toUpperCase()}
                    </p>
                    <p className="text-[15px] font-semibold text-[#F8FAFC] truncate mt-0.5">
                      {heroHack.title}
                    </p>
                    <p className="font-mono text-[11px] text-[#7C8598] mt-0.5">
                      Closes {formatDate(heroHack.registrationDeadline)}
                    </p>
                  </div>
                  <Button href={`/hackathons/${heroHack.slug}`} variant="accent" size="sm">
                    Join Now
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* A. LIVE ACTIVITY MARQUEE STRIP */}
      <section className="border-b border-[#232734] bg-[#C8FF00] text-[#07070A] overflow-hidden py-2.5">
        <div className="animate-arena-marquee font-mono text-[11px] font-bold uppercase tracking-[0.14em]">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={i} className="inline-flex items-center gap-4 px-5 whitespace-nowrap">
              <span className="w-1.5 h-1.5 bg-[#07070A]" />
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* B. FEATURED HACKATHONS */}
      <section className="max-w-[1320px] mx-auto px-5 md:px-10 py-20">
        <SectionHeader
          number="01"
          label="Featured Competitions"
          title="Enter the"
          italicWord="upcoming arenas."
          description="Distinct technical battlegrounds with massive prize pools, live countdowns, and real-world engineering challenges."
          actionLabel="All Hackathons"
          actionHref="/hackathons"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {upcomingHackathons.map((hack, idx) => {
            const regState = getRegistrationStatus(hack.registrationDeadline, hack.endDate);
            const isHeroFeature = idx === 0;
            return (
              <Reveal
                key={hack._id}
                delay={idx * 0.08}
                className={isHeroFeature ? "lg:col-span-12" : "lg:col-span-6"}
              >
                <article className="group border border-[#232734] bg-[#0D0F14] hover:border-[#FF5500] transition-colors overflow-hidden h-full flex flex-col">
                  <div
                    className={`grid grid-cols-1 ${
                      isHeroFeature ? "lg:grid-cols-12" : ""
                    } flex-1`}
                  >
                    <div
                      className={`relative overflow-hidden bg-[#07070A] ${
                        isHeroFeature ? "lg:col-span-6 min-h-[260px]" : "h-52"
                      }`}
                    >
                      <img
                        src={hack.bannerUrl || "/banners/ai-monolith.svg"}
                        alt={hack.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                        <StatusTag
                          dot
                          tone={regState.key === "closing_soon" ? "accent" : "success"}
                        >
                          {regState.label}
                        </StatusTag>
                        <StatusTag tone="default">{hack.mode}</StatusTag>
                      </div>
                      <div className="absolute bottom-4 left-4 bg-[#07070A]/90 border border-[#232734] px-3 py-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7C8598] block">
                          PRIZE POOL
                        </span>
                        <span className="arena-display text-[28px] text-[#C8FF00]">
                          {hack.prizePool}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`p-6 md:p-8 flex flex-col justify-between ${
                        isHeroFeature ? "lg:col-span-6" : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#38BDF8]">
                            {hack.organizerName}
                          </span>
                          <span className="font-mono text-[11px] uppercase text-[#7C8598]">
                            {hack.difficulty}
                          </span>
                        </div>

                        <Link href={`/hackathons/${hack.slug}`}>
                          <h3 className="arena-display text-[32px] md:text-[38px] text-[#F8FAFC] group-hover:text-[#C8FF00] transition-colors">
                            {hack.title}
                          </h3>
                        </Link>

                        <p className="mt-3 text-[14px] text-[#B4BCCB] leading-relaxed">
                          {hack.tagline}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {(hack.technologies || []).slice(0, 5).map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 font-mono text-[10px] uppercase border border-[#232734] bg-[#141720] text-[#B4BCCB]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 space-y-4">
                        {isHeroFeature && (
                          <Countdown
                            targetDate={hack.registrationDeadline}
                            label="Registration Deadline"
                          />
                        )}
                        <div className="pt-4 border-t border-[#232734] flex items-center justify-between gap-4">
                          <div className="font-mono text-[11px] text-[#7C8598]">
                            <div>{formatDateRange(hack.startDate, hack.endDate)}</div>
                            <div className="text-[#F8FAFC] mt-0.5">
                              {hack.registrationsCount} builders locked in
                            </div>
                          </div>
                          <Button href={`/hackathons/${hack.slug}`} variant="primary" size="sm">
                            <span>Join Now</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* C. THE ARENA (INTERACTIVE CATEGORIES) */}
      <section className="border-t border-b border-[#232734] bg-[#0D0F14] py-20">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10">
          <SectionHeader
            number="02"
            label="The Arena"
            title="Choose your"
            italicWord="discipline."
            description="Select a combat track to inspect live hackathon density and deploy directly into active competitions."
            className="border-t-0 pt-0"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {categories.map((cat) => {
                const Icon = categoryIcons[cat.name] || Cpu;
                const active = activeCategory?.name === cat.name;
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => setSelectedCatName(cat.name)}
                    className={`p-5 border text-left transition-all cursor-pointer ${
                      active
                        ? "border-[#C8FF00] bg-[#141720]"
                        : "border-[#232734] bg-[#07070A] hover:border-[#363C50]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <Icon
                        className={`w-5 h-5 ${active ? "text-[#C8FF00]" : "text-[#FF5500]"}`}
                      />
                      <span className="font-mono text-[11px] text-[#7C8598] tabular-num">
                        {cat.count} EVENTS
                      </span>
                    </div>
                    <div className="arena-display text-[24px] text-[#F8FAFC]">{cat.name}</div>
                  </button>
                );
              })}
            </div>

            {activeCategory && (
              <div className="lg:col-span-5 border border-[#FF5500]/50 bg-[#07070A] p-8 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute inset-0 arena-grid-bg opacity-50 pointer-events-none" />
                <div className="relative">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FF5500] mb-3">
                    ACTIVE SECTOR // {activeCategory.count} ARENAS
                  </p>
                  <h3 className="arena-display text-[42px] text-[#F8FAFC]">
                    {activeCategory.name}
                  </h3>
                  <p className="mt-4 text-[15px] text-[#B4BCCB] leading-relaxed">
                    {activeCategory.description}
                  </p>
                </div>
                <div className="relative mt-8 pt-6 border-t border-[#232734] flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] text-[#C8FF00]">
                    STATUS: ACCEPTING BUILDERS
                  </span>
                  <Button
                    href={`/hackathons?category=${encodeURIComponent(activeCategory.name)}`}
                    variant="primary"
                    size="md"
                  >
                    <span>Enter Sector</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* D. WHY PARTICIPATE */}
      <section className="max-w-[1320px] mx-auto px-5 md:px-10 py-20">
        <SectionHeader
          number="03"
          label="Why Compete"
          title="Built for ambitious"
          italicWord="builders."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {arenaBenefits.map((b, i) => {
            const Icon = b.icon;
            return (
              <Reveal key={b.code} delay={i * 0.07}>
                <div className="border border-[#232734] bg-[#0D0F14] p-7 h-full flex flex-col justify-between hover:border-[#C8FF00]/60 transition-colors">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="font-mono text-[11px] text-[#7C8598]">{b.code}</span>
                      <Icon className={`w-5 h-5 ${b.accent}`} />
                    </div>
                    <h3 className="arena-display text-[28px] text-[#F8FAFC] mb-3">{b.title}</h3>
                    <p className="text-[14px] text-[#B4BCCB] leading-relaxed">{b.detail}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* E. THE COMPETITION EXPERIENCE */}
      <section id="how-it-works" className="border-t border-b border-[#232734] bg-[#0D0F14] py-20">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10">
          <SectionHeader
            number="04"
            label="Competition Pipeline"
            title="Five stages from"
            italicWord="idea to trophy."
            className="border-t-0 pt-0"
          />

          <div className="grid grid-cols-1 md:grid-cols-5 border border-[#232734] divide-y md:divide-y-0 md:divide-x divide-[#232734] bg-[#07070A]">
            {timelineStages.map((stage, i) => (
              <Reveal key={stage.step} delay={i * 0.06} className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-[13px] font-bold text-[#FF5500]">
                    STAGE {stage.step}
                  </span>
                  <span className="w-2 h-2 bg-[#C8FF00]" />
                </div>
                <h3 className="arena-display text-[28px] text-[#F8FAFC] mb-2">{stage.title}</h3>
                <p className="text-[13px] text-[#B4BCCB] leading-relaxed">{stage.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* F. PREVIOUS CHAMPIONS */}
      <section id="winners" className="max-w-[1320px] mx-auto px-5 md:px-10 py-20">
        <SectionHeader
          number="05"
          label="Hall of Champions"
          title="Verified"
          italicWord="winning builds."
          description="Top-scoring projects from completed HACKORA arenas—evaluated on architecture, UX, and impact."
          actionLabel="Full Leaderboard"
          actionHref="/hackathons/hackora-autumn-buildathon-2026/results"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {winners.map((w, idx) => (
            <Reveal key={w._id} delay={idx * 0.08}>
              <div className="border border-[#232734] bg-[#0D0F14] p-7 h-full flex flex-col justify-between hover:border-[#C8FF00] transition-colors">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="font-mono text-[13px] font-bold text-[#FF5500]">
                      RANK #{String(w.rank || idx + 1).padStart(2, "0")}
                    </span>
                    <StatusTag tone="success">{w.awardTitle || "Winner"}</StatusTag>
                  </div>

                  <h3 className="arena-display text-[32px] text-[#F8FAFC]">{w.projectName}</h3>
                  <p className="font-mono text-[11px] text-[#38BDF8] mt-1">{w.hackathonTitle}</p>
                  <p className="mt-3 text-[14px] text-[#B4BCCB] leading-relaxed">{w.tagline}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(w.technologies || []).slice(0, 4).map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 font-mono text-[10px] border border-[#232734] bg-[#141720] text-[#B4BCCB]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#232734] flex items-center justify-between">
                  <div>
                    <span className="editorial-label block">Score</span>
                    <span className="arena-display text-[28px] text-[#C8FF00]">
                      {w.averageScore.toFixed(1)}
                      <span className="text-[14px] text-[#7C8598]"> /100</span>
                    </span>
                  </div>
                  <a
                    href={w.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[12px] uppercase text-[#F8FAFC] hover:text-[#C8FF00]"
                  >
                    <span>Source</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FOR ORGANIZERS CALLOUT */}
      <section id="for-organizers" className="border-t border-[#232734] bg-[#0D0F14] py-20">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="editorial-label text-[#FF5500] mb-3">06 // Organizer Infrastructure</p>
            <h2 className="arena-display text-[44px] md:text-[60px] text-[#F8FAFC]">
              Command your own <span className="text-[#FF5500]">hackathon arena.</span>
            </h2>
            <p className="mt-4 text-[15px] text-[#B4BCCB] max-w-xl leading-relaxed">
              Launch custom problem statements, enforce team size limits, route submissions to
              dedicated judge rubrics, inspect real-time registration telemetry, and issue
              verifiable PDF credentials in one click.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button href="/organizer" variant="accent" size="lg">
                <span>Launch Organizer Console</span>
                <ArrowUpRight className="w-4 h-4" />
              </Button>
              <Button href="/register?role=organizer" variant="secondary" size="lg">
                <span>Create Organizer Account</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 border border-[#232734] bg-[#07070A] p-6 space-y-4">
            {[
              "Custom weighted judging criteria & private scoring portals",
              "Real-time registration growth & team roster telemetry",
              "Instant broadcast announcements to all participants",
              "One-click ranked leaderboards & public certificate IDs",
            ].map((item, idx) => (
              <div
                key={item}
                className="flex items-start gap-3 pb-3 border-b border-[#232734] last:border-b-0 last:pb-0"
              >
                <span className="font-mono text-[11px] font-bold text-[#C8FF00] mt-0.5">
                  0{idx + 1}
                </span>
                <span className="text-[14px] text-[#F8FAFC]">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* G. FINAL CTA */}
      <section className="relative overflow-hidden border-t border-[#232734] bg-[#07070A] py-24">
        <div className="absolute inset-0 arena-grid-bg opacity-60 pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(200,255,0,0.09) 0%, rgba(255,85,0,0.06) 40%, transparent 72%)",
          }}
        />
        <div className="relative max-w-[1320px] mx-auto px-5 md:px-10 text-center">
          <p className="editorial-label text-[#C8FF00] mb-4">Final Call // Enter The Arena</p>
          <h2 className="arena-display text-[48px] sm:text-[68px] md:text-[84px] text-[#F8FAFC] max-w-4xl mx-auto">
            YOUR NEXT BIG IDEA <span className="text-[#FF5500]">STARTS HERE.</span>
          </h2>
          <p className="mt-5 text-[16px] text-[#B4BCCB] max-w-xl mx-auto">
            Join builders shipping across AI, infrastructure, climate telemetry, and cryptography.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <MagneticWrapper>
              <Button href="/hackathons" variant="primary" size="lg">
                <Zap className="w-4 h-4" />
                <span>Explore Live Arenas</span>
              </Button>
            </MagneticWrapper>
            <Button href="/register" variant="secondary" size="lg">
              <span>Create Builder Account</span>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
