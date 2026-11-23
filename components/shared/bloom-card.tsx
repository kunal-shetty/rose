import type React from "react"
import { cn } from "@/lib/utils"

interface BloomCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "accent" | "secondary" | "soft" | "glass"
}

const variantClasses = {
  default: "bg-card border border-border/70 shadow-[0_4px_20px_-12px_rgb(200_150_40/0.28)]",
  accent: "bg-accent/20 border border-accent/40",
  secondary: "bg-secondary/15 border border-secondary/30",
  soft: "bg-primary-soft/70 border border-primary/15",
  glass: "bg-card/80 backdrop-blur-md border border-border/60 shadow-glow",
}

export function BloomCard({ children, className, variant = "default", ...props }: BloomCardProps) {
  return (
    <div className={cn("rounded-3xl p-4 sm:p-5", variantClasses[variant], className)} {...props}>
      {children}
    </div>
  )
}
