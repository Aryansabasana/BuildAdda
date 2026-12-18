import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionHeader } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { getCurrentUser } from "@/lib/auth";
import { ArrowUpRight } from "lucide-react";

export const dynamic = "force-dynamic";

const principles = [
  {
    num: "01",
    title: "Built For High-Velocity Shipping",
    body: "Hackathons are at their best when squads spend zero hours wrangling scattered links and 100% of their sprint shipping working code, demos, and architectures.",
  },
  {
    num: "02",
    title: "Verifiable Championship Credentials",
    body: "Every winner, finalist, and participant certificate issued on BuildAdda carries a unique verification ID backed by our public credential registry.",
  },
  {
    num: "03",
    title: "Role-Strict Arena Governance",
    body: "From squad invite-code rosters and weighted judge rubrics to administrator approval queues, every actor operates inside clean, auditable boundaries.",
  },
];

export default async function AboutPage() {
  const currentUser = await getCurrentUser();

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

      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-16 md:py-24">
        <div className="max-w-3xl pb-16">
          <p className="editorial-label text-[#FF5500] mb-4">About BuildAdda</p>
          <h1 className="arena-display text-[52px] md:text-[74px] text-[#F8FAFC]">
            The global arena for builders who <span className="text-[#C8FF00]">ship.</span>
          </h1>
          <p className="mt-6 text-[17px] leading-relaxed text-[#B4BCCB]">
            BuildAdda merges esports-grade competition energy with production hackathon
            operations—connecting ambitious developers, designers, and organizers across the
            world.
          </p>
        </div>

        <SectionHeader
          number="01"
          label="Arena Manifesto"
          title="Three core"
          italicWord="principles."
        />

        <div className="border-b border-[#232734] divide-y divide-[#232734] mb-16">
          {principles.map((p) => (
            <div key={p.num} className="py-8 numbered-row">
              <span className="font-mono text-[12px] font-bold text-[#FF5500]">{p.num}{"//"}</span>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <h2 className="md:col-span-4 text-[20px] font-semibold text-[#F8FAFC]">
                  {p.title}
                </h2>
                <p className="md:col-span-8 text-[15px] leading-relaxed text-[#B4BCCB]">
                  {p.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="border border-[#232734] bg-[#0D0F14] p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="editorial-label text-[#38BDF8] mb-2">Enter The Arena</p>
            <h3 className="arena-display text-[36px] text-[#F8FAFC]">
              Join an upcoming sprint or host your own.
            </h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="/hackathons" variant="primary">
              <span>Explore Arenas</span>
              <ArrowUpRight className="w-4 h-4" />
            </Button>
            <Button href="/verify" variant="secondary">
              <span>Verify Credential</span>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
