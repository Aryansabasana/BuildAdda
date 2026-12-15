import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HackathonDirectory } from "@/components/hackathons/HackathonDirectory";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";

export const dynamic = "force-dynamic";

export default async function HackathonsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  await ensureSeeded();
  const currentUser = await getCurrentUser();
  const params = await searchParams;

  const docs = await Hackathon.find({ status: { $in: ["approved", "completed"] } })
    .sort({ startDate: 1 })
    .lean();

  const techSet = new Set<string>();
  const catSet = new Set<string>();
  const serialized = docs.map((h) => {
    for (const t of h.technologies || []) techSet.add(t);
    for (const c of h.categories || []) catSet.add(c);
    return {
      _id: String(h._id),
      title: h.title,
      slug: h.slug,
      tagline: h.tagline,
      bannerUrl: h.bannerUrl,
      organizerName: h.organizerName,
      status: h.status,
      mode: h.mode,
      location: h.location,
      difficulty: h.difficulty,
      categories: h.categories || [],
      technologies: h.technologies || [],
      prizePool: h.prizePool,
      prizePoolAmount: h.prizePoolAmount,
      registrationDeadline: new Date(h.registrationDeadline).toISOString(),
      startDate: new Date(h.startDate).toISOString(),
      endDate: new Date(h.endDate).toISOString(),
      registrationsCount: h.registrationsCount || 0,
      resultsPublished: Boolean(h.resultsPublished),
      featured: Boolean(h.featured),
    };
  });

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
        <div className="pb-10 border-b border-[#232734] mb-8">
          <p className="editorial-label text-[#FF5500] mb-3">01 // Arena Directory</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="arena-display text-[48px] md:text-[68px] text-[#F8FAFC]">
                Explore <span className="text-[#C8FF00]">hackathons.</span>
              </h1>
              <p className="mt-2 text-[15px] text-[#B4BCCB] max-w-xl">
                Filter live engineering battlegrounds by format, tech stack, prize pool, and
                competition difficulty.
              </p>
            </div>
            <p className="font-mono text-[12px] text-[#C8FF00] tabular-num">
              {serialized.length} ARENAS INDEXED
            </p>
          </div>
        </div>

        <HackathonDirectory
          initialHackathons={serialized}
          technologies={Array.from(techSet).sort()}
          categories={Array.from(catSet).sort()}
          initialCategory={params.category || "all"}
        />
      </main>

      <Footer />
    </div>
  );
}
