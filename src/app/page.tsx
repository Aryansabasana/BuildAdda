import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HomeArenaClient } from "@/components/home/HomeArenaClient";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";
import { Registration } from "@/models/Registration";
import { Submission } from "@/models/Submission";
import { Category } from "@/models/PlatformMeta";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();
  const currentUser = await getCurrentUser();

  const [
    approvedHackathons,
    totalRegistrationsFromRecords,
    totalSubmissions,
    evaluatedCount,
    categoriesRaw,
    winningSubmissions,
  ] = await Promise.all([
    Hackathon.find({ status: { $in: ["approved", "completed"] } })
      .sort({ featured: -1, startDate: 1 })
      .lean(),
    Registration.countDocuments({ status: { $ne: "withdrawn" } }),
    Submission.countDocuments(),
    Submission.countDocuments({ status: "evaluated" }),
    Category.find().sort({ sortOrder: 1 }).lean(),
    Submission.find({ featuredWinner: true })
      .sort({ rank: 1, averageScore: -1 })
      .limit(3)
      .populate("hackathonId", "title slug")
      .lean(),
  ]);

  const upcomingHackathons = approvedHackathons
    .filter((h) => h.status === "approved")
    .slice(0, 3)
    .map((h) => ({
      _id: String(h._id),
      title: h.title,
      slug: h.slug,
      tagline: h.tagline,
      bannerUrl: h.bannerUrl,
      organizerName: h.organizerName,
      status: h.status,
      mode: h.mode,
      difficulty: h.difficulty,
      categories: h.categories || [],
      technologies: h.technologies || [],
      prizePool: h.prizePool,
      prizePoolAmount: h.prizePoolAmount || 0,
      registrationDeadline: new Date(h.registrationDeadline).toISOString(),
      startDate: new Date(h.startDate).toISOString(),
      endDate: new Date(h.endDate).toISOString(),
      registrationsCount: h.registrationsCount || 0,
    }));

  const totalPrizePool = approvedHackathons.reduce(
    (sum, h) => sum + (h.prizePoolAmount || 0),
    0
  );
  const aggregatedBuilders = approvedHackathons.reduce(
    (sum, h) => sum + (h.registrationsCount || 0),
    0
  );
  const builderCount = Math.max(aggregatedBuilders, totalRegistrationsFromRecords);

  const categoryCounts = new Map<string, number>();
  for (const h of approvedHackathons) {
    for (const cat of h.categories || []) {
      categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
    }
  }

  const categories = categoriesRaw.map((c) => ({
    _id: String(c._id),
    name: c.name,
    description: c.description,
    count: categoryCounts.get(c.name) || 0,
  }));

  const winners = winningSubmissions.map((w) => {
    const hack = w.hackathonId as unknown as { title?: string; slug?: string } | null;
    return {
      _id: String(w._id),
      projectName: w.projectName,
      tagline: w.tagline,
      track: w.track,
      technologies: w.technologies || [],
      averageScore: w.averageScore || 0,
      rank: w.rank,
      awardTitle: w.awardTitle,
      githubUrl: w.githubUrl,
      hackathonTitle: hack?.title || "HACKORA Championship",
      hackathonSlug: hack?.slug || "hackora-autumn-buildathon-2026",
    };
  });

  const marqueeItems = [
    ...upcomingHackathons.map(
      (h) => `${h.title} · ${h.prizePool} · DEADLINE ${formatDate(h.registrationDeadline)}`
    ),
    `${builderCount} COMPETITORS REGISTERED ACROSS ${approvedHackathons.length} ARENAS`,
    `${evaluatedCount} PROJECTS EVALUATED WITH VERIFIED CREDENTIALS`,
  ];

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

      <HomeArenaClient
        upcomingHackathons={upcomingHackathons}
        allCount={approvedHackathons.length}
        totalPrizePool={totalPrizePool}
        builderCount={builderCount}
        evaluatedCount={evaluatedCount}
        totalSubmissions={totalSubmissions}
        categories={categories}
        winners={winners}
        marqueeItems={marqueeItems}
      />

      <Footer />
    </div>
  );
}
