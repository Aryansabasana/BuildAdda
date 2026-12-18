"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ArrowUpRight, LogOut, Zap } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

export interface SessionUserSummary {
  id: string;
  name: string;
  email: string;
  role: "participant" | "organizer" | "judge" | "admin";
  emailVerified?: boolean;
}

interface NavbarProps {
  initialUser?: SessionUserSummary | null;
}

const navLinks = [
  { label: "Explore Arenas", href: "/hackathons" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Verify Credential", href: "/verify" },
  { label: "About", href: "/about" },
];

export function Navbar({ initialUser }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [fetchedUser, setFetchedUser] = useState<SessionUserSummary | null>(null);
  const [loggedOut, setLoggedOut] = useState(false);

  useEffect(() => {
    if (initialUser !== undefined) {
      return;
    }
    let mounted = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted) {
          setFetchedUser(data?.user ?? null);
          setLoggedOut(false);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [initialUser, pathname]);

  const user = loggedOut ? null : initialUser !== undefined ? initialUser : fetchedUser;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setLoggedOut(true);
    setFetchedUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  }

  const workspaceHref =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "organizer"
        ? "/organizer"
        : user?.role === "judge"
          ? "/judge"
          : "/dashboard";

  const canJudge = user?.role === "organizer" || user?.role === "admin";

  return (
    <header className="sticky top-0 z-40 bg-[#07070A]/92 backdrop-blur-md border-b border-[#232734]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-10">
          <Logo size="md" />
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
            {navLinks.map((link) => {
              const active =
                link.href !== "/" &&
                !link.href.startsWith("/#") &&
                pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "font-mono text-[12px] uppercase tracking-[0.08em] transition-colors",
                    active
                      ? "text-[#C8FF00]"
                      : "text-[#B4BCCB] hover:text-[#F8FAFC]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              {canJudge && (
                <Link
                  href="/judge"
                  className={cn(
                    "px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] border transition-colors",
                    pathname.startsWith("/judge")
                      ? "border-[#38BDF8] text-[#38BDF8] bg-[#38BDF8]/10"
                      : "border-[#232734] text-[#B4BCCB] hover:text-[#F8FAFC] hover:border-[#363C50]"
                  )}
                >
                  Judging
                </Link>
              )}
              <Link
                href={workspaceHref}
                className="inline-flex items-center gap-2 px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] bg-[#C8FF00] text-[#07070A] hover:bg-[#FF5500] hover:text-[#FFFFFF] transition-colors arena-cut-sm"
              >
                <span className="text-[10px] opacity-80">{user.role}</span>
                <span>Console</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 border border-[#232734] text-[#B4BCCB] hover:text-[#FF5500] hover:border-[#FF5500] transition-colors cursor-pointer"
                aria-label="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 font-mono text-[12px] uppercase tracking-[0.08em] text-[#B4BCCB] hover:text-[#F8FAFC] transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[12px] font-semibold uppercase tracking-[0.08em] bg-[#C8FF00] text-[#07070A] hover:bg-[#FF5500] hover:text-[#FFFFFF] transition-colors arena-cut-sm"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Sign Up</span>
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 border border-[#232734] bg-[#0D0F14] text-[#F8FAFC] cursor-pointer"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-4 h-4 text-[#C8FF00]" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#232734] bg-[#0D0F14]">
          <div className="px-5 py-4 divide-y divide-[#232734]">
            <div className="pb-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2.5 font-mono text-[13px] uppercase tracking-[0.08em] text-[#F8FAFC] hover:text-[#C8FF00]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="pt-4 flex flex-col gap-2.5">
              {user ? (
                <>
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#7C8598] pb-1">
                    <span>{user.name}</span>
                    <span className="uppercase text-[#C8FF00]">{user.role}</span>
                  </div>
                  <Link
                    href={workspaceHref}
                    onClick={() => setMobileOpen(false)}
                    className="w-full py-2.5 text-center font-mono text-[12px] font-semibold uppercase bg-[#C8FF00] text-[#07070A] arena-cut-sm"
                  >
                    Open Console
                  </Link>
                  {canJudge && (
                    <Link
                      href="/judge"
                      onClick={() => setMobileOpen(false)}
                      className="w-full py-2.5 text-center font-mono text-[12px] uppercase border border-[#363C50] text-[#F8FAFC]"
                    >
                      Judging Portal
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full py-2.5 text-center font-mono text-[12px] uppercase border border-[#232734] text-[#B4BCCB] cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full py-2.5 text-center font-mono text-[12px] uppercase border border-[#363C50] text-[#F8FAFC]"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="w-full py-2.5 text-center font-mono text-[12px] font-semibold uppercase bg-[#C8FF00] text-[#07070A] arena-cut-sm"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
