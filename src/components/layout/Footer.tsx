import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const columns = [
  {
    heading: "Arena",
    links: [
      { label: "Explore Hackathons", href: "/hackathons" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Verify Credential", href: "/verify" },
      { label: "About BuildAdda", href: "/about" },
    ],
  },
  {
    heading: "Participants",
    links: [
      { label: "Participant Dashboard", href: "/dashboard" },
      { label: "Participant Sign Up", href: "/register" },
      { label: "Sign In", href: "/login" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-[#232734] bg-[#07070A] mt-auto">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#232734]">
          <div className="md:col-span-6">
            <Logo size="md" />
            <p className="mt-4 arena-display text-[32px] text-[#F8FAFC]">
              Where builders become <span className="text-[#C8FF00]">innovators.</span>
            </p>
            <p className="mt-3 text-[13px] text-[#7C8598] max-w-sm leading-relaxed">
              The futuristic global hackathon arena for student innovators, engineering teams,
              and high-velocity developer competitions.
            </p>
          </div>

          <div className="md:col-span-6 grid grid-cols-2 gap-8">
            {columns.map((col) => (
              <div key={col.heading}>
                <p className="editorial-label text-[#FF5500] mb-4">{col.heading}</p>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[13px] text-[#B4BCCB] hover:text-[#C8FF00] transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-[#7C8598]">
          <p className="font-mono">© {new Date().getFullYear()} BUILDADDA ARENA SYSTEMS.</p>
          <div className="flex items-center gap-6 font-mono text-[11px]">
            <Link href="/verify" className="hover:text-[#C8FF00] transition-colors">
              CERTIFICATE REGISTRY
            </Link>
            <Link href="/about" className="hover:text-[#C8FF00] transition-colors">
              ARENA STANDARDS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
