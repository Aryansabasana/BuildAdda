"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Calendar, Shield, Terminal, Trophy, Users, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StatusTag } from "@/components/ui/StatusTag";
import { Countdown } from "@/components/ui/Countdown";
import { SectionHeader } from "@/components/ui/SectionHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import {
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
  technologies: string[];
  prizePool: string;
  registrationDeadline: string;
  startDate: string;
  endDate: string;
  registrationsCount: number;
}

interface HomeArenaClientProps {
  upcomingHackathons: HomeHackathon[];
}

const arenaBenefits = [
  {
    code: "01",
    title: "Real Stakes & Prizes",
    detail: "Compete for cash grants, hardware bounties, and specialized track awards.",
    icon: Trophy,
    accent: "text-[#C8FF00]",
  },
  {
    code: "02",
    title: "Squads & Networking",
    detail: "Form teams with invite codes and build alongside ambitious engineers and designers.",
    icon: Users,
    accent: "text-[#38BDF8]",
  },
  {
    code: "03",
    title: "Mentor Guidance",
    detail: "Sharpen your architecture with feedback from experienced engineers and judges.",
    icon: Terminal,
    accent: "text-[#FF5500]",
  },
  {
    code: "04",
    title: "Verified Credentials",
    detail: "Earn downloadable certificates backed by unique public verification IDs.",
    icon: Shield,
    accent: "text-[#C8FF00]",
  },
];

const timelineStages = [
  { step: "01", title: "Register", desc: "Claim your spot and pick a competition track." },
  { step: "02", title: "Squad Up", desc: "Create a team or join one with an invite code." },
  { step: "03", title: "Build & Ship", desc: "Submit your GitHub repo, live URL, and demo." },
  { step: "04", title: "Win & Certify", desc: "Get evaluated on rubrics and unlock awards." },
];

export function HomeArenaClient({ upcomingHackathons }: HomeArenaClientProps) {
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

        <div className="relative max-w-[1320px] mx-auto px-5 md:px-10 py-14 md:py-20">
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
                  GLOBAL HACKATHON ARENA
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="arena-display text-[56px] sm:text-[74px] lg:text-[90px] text-[#F8FAFC]"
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
                transition={{ duration: 0.45, delay: 0.16 }}
                className="mt-5 text-[16px] md:text-[18px] leading-relaxed text-[#B4BCCB] max-w-xl"
              >
                Discover hackathons, assemble your squad, ship working products under pressure, and
                claim prizes and verifiable credentials.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24 }}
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
                  <Button href="/register" variant="secondary" size="lg">
                    <span>Participant Sign Up</span>
                  </Button>
                </MagneticWrapper>
              </motion.div>
            </div>

            {/* Right Arena Visual */}
            <div className="lg:col-span-5 space-y-4">
              <Hero3DArenaCore
                hasLiveEvent={Boolean(heroHack)}
                activeEventTitle={heroHack?.title}
                prizePool={heroHack?.prizePool}
                builderCount={heroHack?.registrationsCount}
              />
              {heroHack && (
                <div className="border border-[#232734] bg-[#0D0F14] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FF5500]">
                      UPCOMING // {heroHack.mode.toUpperCase()}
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

      {/* FEATURED OR UPCOMING HACKATHONS (REAL DB RECORDS ONLY) */}
      <section className="max-w-[1320px] mx-auto px-5 md:px-10 py-14 md:py-16">
        <SectionHeader
          number="01"
          label="Live Competitions"
          title="Featured"
          italicWord="hackathons."
          description="Active and upcoming competitions powered live by MongoDB."
          actionLabel="View All"
          actionHref="/hackathons"
        />

        {upcomingHackathons.length === 0 ? (
          <EmptyState
            icon={Calendar}
            label="01 // ARENA READY"
            title="No hackathons available yet."
            description="Upcoming competitions will appear here as soon as they are published. Create a participant account now to be ready when registration opens."
            actionLabel="Participant Sign Up"
            actionHref="/register"
          />
        ) : (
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
                      className={`grid grid-cols-1 ${isHeroFeature ? "lg:grid-cols-12" : ""} flex-1`}
                    >
                      <div
                        className={`relative overflow-hidden bg-[#07070A] ${
                          isHeroFeature ? "lg:col-span-6 min-h-[240px]" : "h-48"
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
                        className={`p-6 md:p-7 flex flex-col justify-between ${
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
                            <h3 className="arena-display text-[32px] text-[#F8FAFC] group-hover:text-[#C8FF00] transition-colors">
                              {hack.title}
                            </h3>
                          </Link>

                          <p className="mt-2.5 text-[14px] text-[#B4BCCB] leading-relaxed">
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

                        <div className="mt-5 space-y-4">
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
                                {hack.registrationsCount} builders registered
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
        )}
      </section>

      {/* COMPACT WHY PARTICIPATE */}
      <section className="border-t border-b border-[#232734] bg-[#0D0F14] py-14 md:py-16">
        <div className="max-w-[1320px] mx-auto px-5 md:px-10">
          <SectionHeader
            number="02"
            label="Why Compete"
            title="Built for ambitious"
            italicWord="builders."
            className="border-t-0 pt-0"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {arenaBenefits.map((b, i) => {
              const Icon = b.icon;
              return (
                <Reveal key={b.code} delay={i * 0.06}>
                  <div className="border border-[#232734] bg-[#07070A] p-6 h-full hover:border-[#C8FF00]/60 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-[11px] text-[#7C8598]">PERK // {b.code}</span>
                      <Icon className={`w-4 h-4 ${b.accent}`} />
                    </div>
                    <h3 className="arena-display text-[26px] text-[#F8FAFC] mb-2">{b.title}</h3>
                    <p className="text-[13px] text-[#B4BCCB] leading-relaxed">{b.detail}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* COMPACT HOW IT WORKS */}
      <section id="how-it-works" className="max-w-[1320px] mx-auto px-5 md:px-10 py-14 md:py-16">
        <SectionHeader
          number="03"
          label="Competition Flow"
          title="From signup to"
          italicWord="shipped."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#232734] divide-y sm:divide-y-0 sm:divide-x divide-[#232734] bg-[#0D0F14]">
          {timelineStages.map((stage, i) => (
            <Reveal key={stage.step} delay={i * 0.05} className="p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[12px] font-bold text-[#FF5500]">
                  STAGE {stage.step}
                </span>
                <span className="w-2 h-2 bg-[#C8FF00]" />
              </div>
              <h3 className="arena-display text-[26px] text-[#F8FAFC] mb-1.5">{stage.title}</h3>
              <p className="text-[13px] text-[#B4BCCB] leading-relaxed">{stage.desc}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden border-t border-[#232734] bg-[#07070A] py-16 md:py-20">
        <div className="absolute inset-0 arena-grid-bg opacity-60 pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(200,255,0,0.09) 0%, rgba(255,85,0,0.06) 40%, transparent 72%)",
          }}
        />
        <div className="relative max-w-[1320px] mx-auto px-5 md:px-10 text-center">
          <p className="editorial-label text-[#C8FF00] mb-3">Enter The Arena</p>
          <h2 className="arena-display text-[44px] sm:text-[62px] md:text-[74px] text-[#F8FAFC] max-w-3xl mx-auto">
            YOUR NEXT BIG IDEA <span className="text-[#FF5500]">STARTS HERE.</span>
          </h2>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <MagneticWrapper>
              <Button href="/hackathons" variant="primary" size="lg">
                <Zap className="w-4 h-4" />
                <span>Explore Hackathons</span>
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
