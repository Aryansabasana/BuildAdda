import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Countdown } from "@/components/ui/Countdown";
import { StatusTag } from "@/components/ui/StatusTag";
import { RegisterPanel } from "@/components/hackathons/RegisterPanel";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Sponsor } from "@/models/Sponsor";
import { JudgeAssignment } from "@/models/JudgeAssignment";
import { Registration } from "@/models/Registration";
import { formatDate, formatDateRange, getRegistrationStatus } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HackathonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;
  const currentUser = await getCurrentUser();

  const hackathon = await Hackathon.findOne({ slug }).lean();
  if (!hackathon) {
    notFound();
  }

  Hackathon.updateOne({ _id: hackathon._id }, { $inc: { viewsCount: 1 } }).catch(() => {});

  const [sponsors, judgeAssignments, existingReg] = await Promise.all([
    Sponsor.find({ hackathonId: hackathon._id }).lean(),
    JudgeAssignment.find({ hackathonId: hackathon._id })
      .populate("userId", "name organization title")
      .lean(),
    currentUser
      ? Registration.findOne({
          hackathonId: hackathon._id,
          userId: currentUser.id,
          status: { $ne: "withdrawn" },
        }).lean()
      : null,
  ]);

  const regState = getRegistrationStatus(hackathon.registrationDeadline, hackathon.endDate);
  const registrationClosed =
    new Date(hackathon.registrationDeadline).getTime() < Date.now() ||
    hackathon.status === "completed";

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar
        initialUser={
          currentUser
            ? {
                id: currentUser.id,
                name: currentUser.name,
                email: currentUser.email,
                role: currentUser.role,
                emailVerified: currentUser.emailVerified,
              }
            : null
        }
      />

      {/* Dramatic Competition Arena Header */}
      <section className="relative border-b border-[#232734] bg-[#0D0F14] overflow-hidden">
        <div className="absolute inset-0 opacity-35">
          <img
            src={hackathon.bannerUrl || "/banners/ai-monolith.svg"}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,10,0.65) 0%, rgba(7,7,10,0.92) 75%, #07070A 100%)",
          }}
        />
        <div className="relative max-w-[1320px] mx-auto px-5 md:px-10 pt-10 pb-14">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[#7C8598] mb-6">
            <Link href="/hackathons" className="hover:text-[#C8FF00]">
              Explore Arenas
            </Link>
            <span>/</span>
            <span className="text-[#F8FAFC] truncate">{hackathon.title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-4">
            <StatusTag
              dot
              tone={
                regState.key === "open"
                  ? "success"
                  : regState.key === "closing_soon"
                    ? "accent"
                    : "muted"
              }
            >
              {regState.label}
            </StatusTag>
            <StatusTag tone="default">{hackathon.mode}</StatusTag>
            <StatusTag tone="warning">{hackathon.difficulty}</StatusTag>
            <span className="font-mono text-[11px] text-[#38BDF8] ml-1">
              HOSTED BY {hackathon.organizerName.toUpperCase()}
            </span>
          </div>

          <h1 className="arena-display text-[48px] sm:text-[64px] md:text-[78px] text-[#F8FAFC] max-w-5xl">
            {hackathon.title}
          </h1>
          <p className="mt-4 text-[17px] md:text-[19px] leading-relaxed text-[#B4BCCB] max-w-3xl">
            {hackathon.tagline}
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Arena Specs */}
          <div className="lg:col-span-8 space-y-12">
            <div className="border border-[#232734] bg-[#0D0F14] p-6 md:p-8">
              <p className="editorial-label text-[#C8FF00] mb-3">00 // Mission Briefing</p>
              <p className="text-[15px] leading-[1.75] text-[#B4BCCB]">{hackathon.description}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {(hackathon.categories || []).map((c: string) => (
                  <span
                    key={c}
                    className="px-2.5 py-1 text-[11px] font-mono uppercase bg-[#141720] border border-[#363C50] text-[#F8FAFC]"
                  >
                    {c}
                  </span>
                ))}
                {(hackathon.technologies || []).map((t: string) => (
                  <span
                    key={t}
                    className="px-2.5 py-1 text-[11px] font-mono uppercase border border-[#232734] text-[#38BDF8]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* 01 Tracks */}
            <section className="border-t border-[#232734] pt-8">
              <div className="numbered-row">
                <span className="font-mono text-[12px] font-bold text-[#FF5500]">01//</span>
                <div>
                  <h2 className="arena-display text-[36px] text-[#F8FAFC] mb-6">
                    Competition <span className="text-[#C8FF00]">Tracks</span>
                  </h2>
                  <div className="grid grid-cols-1 gap-4">
                    {(hackathon.tracks || []).map((track, i) => (
                      <div
                        key={i}
                        className="border border-[#232734] bg-[#0D0F14] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#C8FF00]/60 transition-colors"
                      >
                        <div>
                          <h3 className="text-[16px] font-semibold text-[#F8FAFC]">
                            {track.name}
                          </h3>
                          <p className="text-[13px] text-[#B4BCCB] mt-1">{track.description}</p>
                        </div>
                        {track.prize && (
                          <span className="arena-display text-[28px] text-[#C8FF00] shrink-0">
                            {track.prize}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 02 Timeline */}
            <section className="border-t border-[#232734] pt-8">
              <div className="numbered-row">
                <span className="font-mono text-[12px] font-bold text-[#FF5500]">02//</span>
                <div>
                  <h2 className="arena-display text-[36px] text-[#F8FAFC] mb-6">
                    Event <span className="text-[#C8FF00]">Timeline</span>
                  </h2>
                  <div className="border-l border-[#232734] pl-6 space-y-6">
                    {(hackathon.schedule || []).map((item, i) => (
                      <div key={i} className="relative">
                        <span className="w-2.5 h-2.5 bg-[#FF5500] absolute -left-[29px] top-1.5" />
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#C8FF00]">
                          {item.time}
                        </p>
                        <h3 className="text-[16px] font-semibold text-[#F8FAFC] mt-1">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="text-[13px] text-[#B4BCCB] mt-1">{item.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 03 Problem Statements */}
            <section className="border-t border-[#232734] pt-8">
              <div className="numbered-row">
                <span className="font-mono text-[12px] font-bold text-[#FF5500]">03//</span>
                <div>
                  <h2 className="arena-display text-[36px] text-[#F8FAFC] mb-6">
                    Problem <span className="text-[#C8FF00]">Statements</span>
                  </h2>
                  {(hackathon.problemStatements || []).length === 0 ? (
                    <p className="text-[14px] text-[#7C8598]">
                      Open arena prompt — innovate freely across event tracks.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {hackathon.problemStatements.map((ps, i) => (
                        <div key={i} className="border border-[#232734] bg-[#0D0F14] p-6">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="font-mono text-[12px] font-bold text-[#FF5500]">
                              {ps.code}
                            </span>
                            <span className="font-mono text-[11px] text-[#38BDF8]">
                              {ps.track}
                            </span>
                          </div>
                          <h3 className="text-[17px] font-semibold text-[#F8FAFC]">{ps.title}</h3>
                          <p className="text-[14px] text-[#B4BCCB] mt-1.5 leading-relaxed">
                            {ps.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* 04 Judging Criteria */}
            <section className="border-t border-[#232734] pt-8">
              <div className="numbered-row">
                <span className="font-mono text-[12px] font-bold text-[#FF5500]">04//</span>
                <div>
                  <h2 className="arena-display text-[36px] text-[#F8FAFC] mb-6">
                    Judging <span className="text-[#C8FF00]">Rubric</span>
                  </h2>
                  <div className="border border-[#232734] divide-y divide-[#232734] bg-[#0D0F14]">
                    {(hackathon.judgingCriteria || []).map((c, i) => (
                      <div key={i} className="p-5 flex items-center justify-between gap-4">
                        <div>
                          <h3 className="text-[15px] font-semibold text-[#F8FAFC]">{c.name}</h3>
                          <p className="text-[13px] text-[#B4BCCB] mt-0.5">{c.description}</p>
                        </div>
                        <span className="arena-display text-[26px] text-[#C8FF00] tabular-num shrink-0">
                          {c.weight}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 05 Rules */}
            <section className="border-t border-[#232734] pt-8">
              <div className="numbered-row">
                <span className="font-mono text-[12px] font-bold text-[#FF5500]">05//</span>
                <div>
                  <h2 className="arena-display text-[36px] text-[#F8FAFC] mb-5">
                    Arena <span className="text-[#C8FF00]">Rules</span>
                  </h2>
                  <ol className="space-y-3">
                    {(hackathon.rules || []).map((rule: string, idx: number) => (
                      <li
                        key={idx}
                        className="grid grid-cols-[32px_1fr] items-baseline text-[14px] text-[#B4BCCB] leading-relaxed"
                      >
                        <span className="font-mono text-[11px] text-[#C8FF00]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>

            {/* 06 Sponsors & 07 Judges */}
            <section className="border-t border-[#232734] pt-8">
              <div className="numbered-row">
                <span className="font-mono text-[12px] font-bold text-[#FF5500]">06//</span>
                <div className="space-y-8">
                  <div>
                    <h2 className="arena-display text-[36px] text-[#F8FAFC] mb-5">
                      Sponsors &amp; <span className="text-[#C8FF00]">Judges</span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {sponsors.map((sp) => (
                        <div key={String(sp._id)} className="border border-[#232734] bg-[#0D0F14] p-5">
                          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#FF5500]">
                            {sp.tier} Partner
                          </p>
                          <h3 className="text-[16px] font-semibold text-[#F8FAFC] mt-1">
                            {sp.name}
                          </h3>
                          <p className="text-[13px] text-[#B4BCCB] mt-1">{sp.description}</p>
                        </div>
                      ))}
                      {judgeAssignments.map((ja) => {
                        const judgeUser = ja.userId as unknown as {
                          name?: string;
                          title?: string;
                          organization?: string;
                        } | null;
                        return (
                          <div key={String(ja._id)} className="border border-[#232734] bg-[#141720] p-5">
                            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#38BDF8]">
                              Arena Judge
                            </p>
                            <p className="text-[16px] font-semibold text-[#F8FAFC] mt-1">
                              {judgeUser?.name || "Technical Judge"}
                            </p>
                            <p className="text-[12px] text-[#B4BCCB]">
                              {ja.title || judgeUser?.title} ·{" "}
                              {ja.organization || judgeUser?.organization}
                            </p>
                          </div>
                        );
                      })}
                      {(hackathon.mentors || []).map((m, i) => (
                        <div key={i} className="border border-[#232734] bg-[#0D0F14] p-5">
                          <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#C8FF00]">
                            Mentor
                          </p>
                          <p className="text-[16px] font-semibold text-[#F8FAFC] mt-1">{m.name}</p>
                          <p className="text-[12px] text-[#B4BCCB]">
                            {m.role} · {m.organization}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 07 FAQs */}
            {(hackathon.faqs || []).length > 0 && (
              <section className="border-t border-[#232734] pt-8">
                <div className="numbered-row">
                  <span className="font-mono text-[12px] font-bold text-[#FF5500]">07//</span>
                  <div>
                    <h2 className="arena-display text-[36px] text-[#F8FAFC] mb-5">
                      Arena <span className="text-[#C8FF00]">FAQ</span>
                    </h2>
                    <div className="divide-y divide-[#232734] border-t border-b border-[#232734]">
                      {hackathon.faqs.map((f, i) => (
                        <div key={i} className="py-4">
                          <h3 className="text-[15px] font-semibold text-[#F8FAFC]">{f.question}</h3>
                          <p className="text-[13px] text-[#B4BCCB] mt-1.5 leading-relaxed">
                            {f.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Right Sticky Combat Telemetry Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 border border-[#232734] bg-[#0D0F14] p-6 space-y-6">
            <div>
              <p className="editorial-label text-[#FF5500] mb-1">Total Prize Pool</p>
              <p className="arena-display text-[54px] text-[#C8FF00] tabular-num">
                {hackathon.prizePool}
              </p>
            </div>

            <Countdown targetDate={new Date(hackathon.registrationDeadline).toISOString()} />

            <dl className="divide-y divide-[#232734] text-[13px]">
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#7C8598]">Dates</dt>
                <dd className="font-mono text-[#F8FAFC] text-right tabular-num">
                  {formatDateRange(hackathon.startDate, hackathon.endDate)}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#7C8598]">Deadline</dt>
                <dd className="font-mono text-[#F8FAFC] text-right tabular-num">
                  {formatDate(hackathon.registrationDeadline)}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#7C8598]">Mode &amp; Venue</dt>
                <dd className="text-[#F8FAFC] text-right capitalize">
                  {hackathon.mode} · {hackathon.location}
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#7C8598]">Squad Size</dt>
                <dd className="font-mono text-[#C8FF00] text-right tabular-num">
                  {hackathon.minTeamSize}–{hackathon.maxTeamSize} builders
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[#7C8598]">Registered</dt>
                <dd className="font-mono text-[#F8FAFC] text-right tabular-num">
                  {hackathon.registrationsCount} builders
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-[#7C8598] mb-1">Eligibility</dt>
                <dd className="text-[#B4BCCB] leading-relaxed">{hackathon.eligibility}</dd>
              </div>
            </dl>

            <RegisterPanel
              slug={hackathon.slug}
              hackathonTitle={hackathon.title}
              tracks={(hackathon.tracks || []).map((t) => ({ name: t.name }))}
              isAuthenticated={Boolean(currentUser)}
              isRegistered={Boolean(existingReg)}
              registrationStatus={existingReg?.status}
              registrationClosed={registrationClosed}
              resultsPublished={Boolean(hackathon.resultsPublished)}
            />
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
