import type React from "react"

interface BloomCardProps {
  children: React.ReactNode
  className?: string
  variant?: "default" | "accent" | "secondary"
}

export function BloomCard({ children, className = "", variant = "default" }: BloomCardProps) {
  const variantClasses = {
    default: "bg-card border border-border shadow-sm hover:shadow-md",
    accent: "bg-accent/10 border border-accent/20 shadow-sm",
    secondary: "bg-secondary/10 border border-secondary/20 shadow-sm",
  }

  return <div className={`rounded-lg p-4 ${variantClasses[variant]} ${className}`}>{children}</div>
}
