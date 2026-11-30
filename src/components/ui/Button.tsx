import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        {
          "bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary-hover":
            variant === "primary",
          "bg-bg-elevated text-text-primary hover:bg-border-subtle":
            variant === "secondary",
          "border border-border-subtle bg-bg-surface text-text-primary hover:border-primary/60":
            variant === "outline",
          "text-text-secondary hover:bg-bg-elevated hover:text-text-primary":
            variant === "ghost",
        },
        {
          "h-9 px-3.5 text-xs": size === "sm",
          "h-10 px-4 text-sm": size === "md",
          "h-12 px-6 text-base": size === "lg",
        },
        className
      )}
      {...props}
    />
  );
}