import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Logo({ href = "/", size = "md", className }: LogoProps) {
  const sizeStyles = {
    sm: "text-[16px] tracking-[0.14em]",
    md: "text-[20px] tracking-[0.16em]",
    lg: "text-[26px] tracking-[0.18em]",
  };

  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-display font-extrabold uppercase text-[#F8FAFC] select-none",
        sizeStyles[size],
        className
      )}
    >
      <span className="inline-flex items-center justify-center w-2.5 h-2.5 bg-[#FF5500] arena-cut-sm" />
      <span>
        BUILD<span className="text-[#C8FF00]">ADDA</span>
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus-visible:outline-[#C8FF00]">
      {content}
    </Link>
  );
}
