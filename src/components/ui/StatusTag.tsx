import { cn } from "@/lib/utils";

type StatusTone = "default" | "accent" | "success" | "warning" | "muted";

interface StatusTagProps {
  children: React.ReactNode;
  tone?: StatusTone;
  dot?: boolean;
  className?: string;
}

const toneClasses: Record<StatusTone, string> = {
  default: "text-[#F8FAFC] border-[#363C50] bg-[#141720]",
  accent: "text-[#FF5500] border-[#FF5500]/40 bg-[#FF5500]/10",
  success: "text-[#C8FF00] border-[#C8FF00]/40 bg-[#C8FF00]/10",
  warning: "text-[#38BDF8] border-[#38BDF8]/40 bg-[#38BDF8]/10",
  muted: "text-[#7C8598] border-[#232734] bg-[#0D0F14]",
};

const dotColors: Record<StatusTone, string> = {
  default: "bg-[#F8FAFC]",
  accent: "bg-[#FF5500]",
  success: "bg-[#C8FF00]",
  warning: "bg-[#38BDF8]",
  muted: "bg-[#7C8598]",
};

export function StatusTag({
  children,
  tone = "default",
  dot = false,
  className,
}: StatusTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 border font-mono text-[10px] font-semibold uppercase tracking-[0.1em]",
        toneClasses[tone],
        className
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5", dotColors[tone])} />}
      {children}
    </span>
  );
}
