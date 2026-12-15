import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Award, ExternalLink } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { StatusTag } from "@/components/ui/StatusTag";
import { EmptyState } from "@/components/ui/EmptyState";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Submission } from "@/models/Submission";
import { Certificate } from "@/models/Certificate";
import "@/models/Team";
import "@/models/User";

export const dynamic = "force-dynamic";

export default async function HackathonResultsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;
  const currentUser = await getCurrentUser();

  const hackathon = await Hackathon.findOne({ slug }).lean();
  if (!hackathon) notFound();

  const [submissions, certificates] = await Promise.all([
    Submission.find({ hackathonId: hackathon._id })
      .populate("teamId", "name")
      .populate("userId", "name")
      .sort({ rank: 1, averageScore: -1 })
      .lean(),
    Certificate.find({ hackathonId: hackathon._id }).lean(),
  ]);

  const winners = submissions.filter((s) => (s.rank && s.rank <= 3) || s.featuredWinner);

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

      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-12 md:py-16">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#7C8598] mb-6">
          <Link href="/hackathons" className="hover:text-[#C8FF00]">
            Arenas
          </Link>
          <span>/</span>
          <Link href={`/hackathons/${hackathon.slug}`} className="hover:text-[#C8FF00]">
            {hackathon.title}
          </Link>
          <span>/</span>
          <span className="text-[#F8FAFC]">Results</span>
        </div>

        <div className="pb-10 border-b border-[#232734] mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="editorial-label text-[#FF5500] mb-2">Official Championship Results</p>
            <h1 className="arena-display text-[44px] md:text-[62px] text-[#F8FAFC]">
              {hackathon.title} <span className="text-[#C8FF00]">Leaderboard</span>
            </h1>
            <p className="text-[14px] text-[#B4BCCB] mt-2">
              Hosted by {hackathon.organizerName} · Prize Pool {hackathon.prizePool}
            </p>
          </div>
          <Link
            href="/verify"
            className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase text-[#C8FF00] border border-[#232734] bg-[#0D0F14] px-4 py-2.5 hover:border-[#C8FF00]"
          >
            <Award className="w-3.5 h-3.5" /> Verify Certificates Registry
          </Link>
        </div>

        {!hackathon.resultsPublished ? (
          <EmptyState
            title="Results have not been published yet"
            description="Submissions are currently under evaluation by the judging panel."
            actionLabel="Return to Arena"
            actionHref={`/hackathons/${hackathon.slug}`}
          />
        ) : (
          <div className="space-y-16">
            <section>
              <p className="editorial-label text-[#38BDF8] mb-4">01 // Champions Podium</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {winners.map((w, idx) => {
                  const teamObj = w.teamId as unknown as { name?: string } | null;
                  const userObj = w.userId as unknown as { name?: string } | null;
                  return (
                    <div
                      key={String(w._id)}
                      className="p-7 border border-[#232734] bg-[#0D0F14] hover:border-[#C8FF00] transition-colors flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <span className="font-mono text-[13px] font-bold text-[#FF5500]">
                            RANK #{String(w.rank || idx + 1).padStart(2, "0")}
                          </span>
                          <StatusTag tone="success">{w.awardTitle || "Winner"}</StatusTag>
                        </div>
                        <h2 className="arena-display text-[34px] text-[#F8FAFC]">
                          {w.projectName}
                        </h2>
                        <p className="text-[12px] font-mono text-[#38BDF8] mt-1">
                          {teamObj?.name ? `Squad ${teamObj.name}` : userObj?.name}
                        </p>
                        <p className="text-[14px] text-[#B4BCCB] mt-3 leading-relaxed">
                          {w.tagline || w.description}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#232734] flex items-center justify-between">
                        <span className="arena-display text-[28px] text-[#C8FF00] tabular-num">
                          {w.averageScore.toFixed(1)}
                          <span className="text-[13px] text-[#7C8598]"> / 100</span>
                        </span>
                        <a
                          href={w.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[12px] uppercase text-[#F8FAFC] hover:text-[#C8FF00]"
                        >
                          Source <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <p className="editorial-label text-[#38BDF8] mb-4">02 // Complete Rankings</p>
              <div className="border border-[#232734] bg-[#0D0F14] overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="bg-[#141720] border-b border-[#232734] editorial-label">
                    <tr>
                      <th className="py-3.5 px-5">Rank</th>
                      <th className="py-3.5 px-5">Project</th>
                      <th className="py-3.5 px-5">Squad / Builder</th>
                      <th className="py-3.5 px-5">Track</th>
                      <th className="py-3.5 px-5">Award</th>
                      <th className="py-3.5 px-5 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#232734]">
                    {submissions.map((s, idx) => {
                      const teamObj = s.teamId as unknown as { name?: string } | null;
                      const userObj = s.userId as unknown as { name?: string } | null;
                      return (
                        <tr key={String(s._id)} className="hover:bg-[#141720]/70">
                          <td className="py-4 px-5 font-mono font-bold text-[#FF5500] tabular-num">
                            #{String(s.rank || idx + 1).padStart(2, "0")}
                          </td>
                          <td className="py-4 px-5">
                            <div className="font-semibold text-[#F8FAFC]">{s.projectName}</div>
                            <div className="text-[12px] text-[#7C8598]">{s.tagline}</div>
                          </td>
                          <td className="py-4 px-5 text-[#B4BCCB]">
                            {teamObj?.name || userObj?.name}
                          </td>
                          <td className="py-4 px-5 text-[#7C8598]">{s.track || "General"}</td>
                          <td className="py-4 px-5">
                            {s.awardTitle ? (
                              <StatusTag tone="default">{s.awardTitle}</StatusTag>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="py-4 px-5 text-right font-mono font-bold text-[#C8FF00] tabular-num">
                            {s.averageScore.toFixed(1)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {certificates.length > 0 && (
              <section>
                <p className="editorial-label text-[#38BDF8] mb-4">03 // Issued Credentials</p>
                <div className="border border-[#232734] bg-[#0D0F14] divide-y divide-[#232734]">
                  {certificates.map((c) => (
                    <div
                      key={String(c._id)}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-semibold text-[#F8FAFC]">{c.recipientName}</span>
                        <span className="text-[13px] text-[#7C8598] ml-2">— {c.awardTitle}</span>
                      </div>
                      <Link
                        href={`/verify/${c.certificateId}`}
                        className="inline-flex items-center gap-1 font-mono text-[12px] text-[#C8FF00] hover:underline"
                      >
                        {c.certificateId} <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
