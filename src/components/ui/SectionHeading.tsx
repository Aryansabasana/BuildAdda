import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  number: string;
  label?: string;
  title: string;
  italicWord?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}

export function SectionHeader({
  number,
  label,
  title,
  italicWord,
  description,
  actionLabel,
  actionHref,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("border-t border-[#232734] pt-8 pb-10", className)}>
      <div className="numbered-row">
        <span className="font-mono text-[12px] font-semibold tracking-[0.12em] text-[#FF5500] tabular-num pt-1">
          {number}{"//"}
        </span>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            {label && <p className="editorial-label text-[#38BDF8] mb-2">{label}</p>}
            <h2 className="arena-display text-[38px] md:text-[54px] text-[#F8FAFC]">
              {title}
              {italicWord ? (
                <>
                  {" "}
                  <span className="text-[#C8FF00]">{italicWord}</span>
                </>
              ) : null}
            </h2>
            {description && (
              <p className="mt-3 text-[15px] leading-relaxed text-[#B4BCCB] max-w-xl">
                {description}
              </p>
            )}
          </div>
          {actionLabel && actionHref && (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-[0.08em] text-[#C8FF00] border border-[#232734] bg-[#141720] px-4 py-2.5 hover:border-[#C8FF00] hover:bg-[#C8FF00] hover:text-[#07070A] transition-colors self-start md:self-end shrink-0"
            >
              <span>{actionLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
