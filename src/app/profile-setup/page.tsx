"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";

export default function ProfileSetupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState("participant");
  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [bio, setBio] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          router.push("/login");
          return;
        }
        setName(data.user.name || "");
        setRole(data.user.role || "participant");
        setTitle(data.user.title || "");
        setOrganization(data.user.organization || "");
        setSkillsText((data.user.skills || []).join(", "));
        setBio(data.user.bio || "");
        setGithubUrl(data.user.githubUrl || "");
        setPortfolioUrl(data.user.portfolioUrl || "");
      });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const skills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/auth/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        title,
        organization,
        bio,
        skills,
        githubUrl,
        portfolioUrl,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Could not save profile.");
      return;
    }

    if (role === "organizer") router.push("/organizer");
    else if (role === "admin") router.push("/admin");
    else router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#07070A] text-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 max-w-[1320px] mx-auto w-full px-5 md:px-10 py-14 md:py-20">
        <div className="max-w-2xl mx-auto">
          <p className="editorial-label text-[#FF5500] mb-3">03 // Profile Setup</p>
          <h1 className="arena-display text-[48px] text-[#F8FAFC]">
            Configure your <span className="text-[#C8FF00]">builder identity.</span>
          </h1>
          <p className="mt-3 text-[15px] text-[#B4BCCB]">
            This profile appears on squad rosters, project submissions, and arena leaderboards.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5 border-t border-[#232734] pt-8">
            {error && (
              <div className="border border-[#FF5500] bg-[#FF5500]/10 px-4 py-3 text-[13px]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="editorial-label block mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="editorial-label block mb-2">Headline / Role</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Full-Stack Engineer"
                  className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="editorial-label block mb-2">University / Organization</label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Stanford University / Foundry Systems"
                className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="editorial-label block mb-2">
                Primary Technologies (comma separated)
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="TypeScript, Next.js, Python, MongoDB"
                className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="editorial-label block mb-2">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="What do you like building?"
                className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="editorial-label block mb-2">GitHub URL</label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="editorial-label block mb-2">Portfolio / Website</label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://yourdomain.dev"
                  className="w-full border border-[#232734] bg-[#0D0F14] px-4 py-3 text-[14px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
                />
              </div>
            </div>

            <Button type="submit" disabled={saving} variant="primary" size="lg">
              {saving ? "Saving Profile..." : "Save & Enter Arena"}
            </Button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
