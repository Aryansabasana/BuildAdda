import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { getCurrentUser, getRoleHomePath } from "@/lib/auth";
import { User } from "@/models/User";
import { Hackathon } from "@/models/Hackathon";
import { Registration } from "@/models/Registration";
import { Submission } from "@/models/Submission";
import { Certificate } from "@/models/Certificate";
import { Category, EventReport, PlatformSetting } from "@/models/PlatformMeta";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (user.role !== "admin") {
    redirect(getRoleHomePath(user.role));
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
