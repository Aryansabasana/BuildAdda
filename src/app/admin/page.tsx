import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentUser } from "@/lib/auth";
import { User } from "@/models/User";
import { Hackathon } from "@/models/Hackathon";
import { Registration } from "@/models/Registration";
import { Submission } from "@/models/Submission";
import { Certificate } from "@/models/Certificate";
import { Category, EventReport, PlatformSetting } from "@/models/PlatformMeta";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
        <Navbar
          initialUser={{
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            emailVerified: user.emailVerified,
          }}
        />
        <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-20">
          <div className="max-w-lg border border-[#232734] bg-[#0D0F14] p-8">
            <p className="editorial-label text-[#FF5500] mb-2">Restricted Area</p>
            <h1 className="arena-display text-[38px] text-[#F8FAFC]">
              Administrator privileges required.
            </h1>
            <p className="mt-3 text-[14px] text-[#B4BCCB]">
              Your account role is <strong>{user.role}</strong>. Sign in with an administrator
              account to moderate events and manage platform settings.
            </p>
            <div className="mt-6 flex gap-3">
              <Button href="/" variant="primary" size="sm">
                Return Home
              </Button>
              <Button href="/login" variant="secondary" size="sm">
                Switch Account
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const [
    users,
    hackathons,
    reports,
    categories,
    settings,
    registrationsCount,
    submissionsCount,
    certificatesCount,
  ] = await Promise.all([
    User.find({}, { passwordHash: 0 }).sort({ createdAt: -1 }).lean(),
    Hackathon.find().sort({ createdAt: -1 }).lean(),
    EventReport.find()
      .populate("hackathonId", "title slug organizerName")
      .populate("reporterId", "name email")
      .sort({ createdAt: -1 })
      .lean(),
    Category.find().sort({ sortOrder: 1 }).lean(),
    PlatformSetting.findOne({ key: "global" }).lean(),
    Registration.countDocuments(),
    Submission.countDocuments(),
    Certificate.countDocuments(),
  ]);

  const serialized = JSON.parse(
    JSON.stringify({
      users,
      hackathons,
      reports,
      categories,
      settings,
      activity: {
        usersCount: users.length,
        organizersCount: users.filter((u) => u.role === "organizer").length,
        hackathonsCount: hackathons.length,
        pendingApprovals: hackathons.filter((h) => h.status === "pending_approval").length,
        registrationsCount,
        submissionsCount,
        certificatesCount,
        openReportsCount: reports.filter((r) => r.status === "open").length,
      },
    })
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar
        initialUser={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          emailVerified: user.emailVerified,
        }}
      />
      <main className="flex-1">
        <AdminDashboardClient initialData={serialized} />
      </main>
      <Footer />
    </div>
  );
}
