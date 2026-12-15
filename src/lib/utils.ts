export function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(" ");
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "TBD";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...options,
  });
}

export function formatDateRange(start: string | Date, end: string | Date): string {
  const s = typeof start === "string" ? new Date(start) : start;
  const e = typeof end === "string" ? new Date(end) : end;
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return "Dates TBD";

  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
  if (sameMonth) {
    return `${s.toLocaleDateString("en-US", { month: "short" })} ${s.getDate()}–${e.getDate()}, ${e.getFullYear()}`;
  }
  return `${formatDate(s, { month: "short", day: "numeric" })} – ${formatDate(e)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function generateInviteCode(prefix = "HKR"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export function getRegistrationStatus(deadline: string | Date, endDate?: string | Date): {
  label: string;
  key: "open" | "closing_soon" | "closed" | "completed";
} {
  const now = Date.now();
  const dl = new Date(deadline).getTime();
  const end = endDate ? new Date(endDate).getTime() : dl;

  if (end < now) {
    return { label: "Completed", key: "completed" };
  }
  if (dl < now) {
    return { label: "Closed", key: "closed" };
  }
  const diffDays = (dl - now) / (1000 * 60 * 60 * 24);
  if (diffDays <= 5) {
    return { label: "Closing Soon", key: "closing_soon" };
  }
  return { label: "Open", key: "open" };
}
