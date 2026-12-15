import { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "accent" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#C8FF00] text-[#07070A] font-semibold hover:bg-[#FF5500] hover:text-[#FFFFFF] arena-cut-sm",
  secondary:
    "bg-[#141720] text-[#F8FAFC] border border-[#363C50] hover:border-[#C8FF00] hover:text-[#C8FF00]",
  accent:
    "bg-[#FF5500] text-[#FFFFFF] font-semibold hover:bg-[#C8FF00] hover:text-[#07070A] arena-cut-sm",
  ghost:
    "bg-transparent text-[#B4BCCB] border border-transparent hover:bg-[#141720] hover:text-[#F8FAFC]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-[12px]",
  md: "px-5 py-2.5 text-[13px]",
  lg: "px-6 py-3.5 text-[14px]",
};

type ButtonAsButton = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps & {
  href: string;
};

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const { variant = "primary", size = "md", className, children } = props;
  const classes = cn(
    "inline-flex items-center justify-center gap-2 font-mono uppercase tracking-[0.06em] transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap active:scale-[0.98]",
    variantClasses[variant],
    sizeClasses[size],
    className
  );

  if ("href" in props && props.href !== undefined) {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }

  const {
    href: _ignored,
    className: _ignoredClass,
    variant: _ignoredVariant,
    size: _ignoredSize,
    children: _ignoredChildren,
    ...rest
  } = props as ButtonAsButton;
  void _ignored;
  void _ignoredClass;
  void _ignoredVariant;
  void _ignoredSize;
  void _ignoredChildren;
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
