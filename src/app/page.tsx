import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HomeArenaClient } from "@/components/home/HomeArenaClient";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Hackathon } from "@/models/Hackathon";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await connectDB();
  const currentUser = await getCurrentUser();

  const approvedHackathons = await Hackathon.find({
    status: "approved",
    endDate: { $gte: new Date() },
  })
    .sort({ featured: -1, startDate: 1 })
    .limit(3)
    .lean();

  const upcomingHackathons = approvedHackathons.map((h) => ({
    _id: String(h._id),
    title: h.title,
    slug: h.slug,
    tagline: h.tagline,
    bannerUrl: h.bannerUrl,
    organizerName: h.organizerName,
    status: h.status,
    mode: h.mode,
    difficulty: h.difficulty,
    technologies: h.technologies || [],
    prizePool: h.prizePool,
    registrationDeadline: new Date(h.registrationDeadline).toISOString(),
    startDate: new Date(h.startDate).toISOString(),
    endDate: new Date(h.endDate).toISOString(),
    registrationsCount: h.registrationsCount || 0,
  }));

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

      <HomeArenaClient upcomingHackathons={upcomingHackathons} />

      <Footer />
    </div>
  );
}
