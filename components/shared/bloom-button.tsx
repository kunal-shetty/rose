import type React from "react"
import { cn } from "@/lib/utils"

interface BloomButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent" | "soft" | "outline" | "ghost" | "danger"
  size?: "sm" | "md" | "lg"
  ref?: React.Ref<HTMLButtonElement>
}

const variantClasses = {
  primary: "bg-primary text-primary-foreground shadow-glow hover:brightness-105",
  secondary: "bg-secondary text-secondary-foreground hover:brightness-105",
  accent: "bg-gradient-to-r from-primary to-[color-mix(in_oklab,var(--primary),var(--accent)_45%)] text-primary-foreground shadow-glow hover:brightness-105",
  soft: "bg-primary-soft text-primary-ink hover:bg-primary/15",
  outline: "border-2 border-border bg-card/60 text-foreground hover:bg-muted",
  ghost: "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
  danger: "border-2 border-destructive/30 bg-destructive/5 text-destructive hover:bg-destructive/10",
}

const sizeClasses = {
  sm: "px-3.5 py-2 text-sm",
  md: "px-5 py-3 text-[15px]",
  lg: "px-6 py-3.5 text-base",
}

export function BloomButton({
  children,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: BloomButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:active:scale-100",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
