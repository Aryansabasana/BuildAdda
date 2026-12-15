import { LucideIcon } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: LucideIcon;
  label?: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  label = "00 // EMPTY",
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="border border-[#232734] bg-[#0D0F14] px-6 py-14 text-center">
      <div className="max-w-md mx-auto">
        {Icon && (
          <div className="inline-flex items-center justify-center w-10 h-10 border border-[#363C50] bg-[#141720] mb-4">
            <Icon className="w-4 h-4 text-[#C8FF00]" strokeWidth={1.75} />
          </div>
        )}
        <p className="editorial-label text-[#FF5500] mb-2">{label}</p>
        <h3 className="arena-display text-[28px] text-[#F8FAFC] mb-2">{title}</h3>
        <p className="text-[14px] text-[#B4BCCB] leading-relaxed mb-6">{description}</p>
        {actionLabel && actionHref && (
          <Button href={actionHref} variant="primary" size="sm">
            {actionLabel}
          </Button>
        )}
        {actionLabel && onAction && !actionHref && (
          <Button onClick={onAction} variant="primary" size="sm">
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
