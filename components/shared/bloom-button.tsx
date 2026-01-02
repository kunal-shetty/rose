import type React from "react"

interface BloomButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  variant?: "primary" | "secondary" | "accent" | "outline"
  size?: "sm" | "md" | "lg"
}

export function BloomButton({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: BloomButtonProps) {
  const variantClasses = {
    primary: "bg-primary text-primary-foreground hover:bg-opacity-90",
    secondary: "bg-secondary text-secondary-foreground hover:bg-opacity-90",
    accent: "bg-accent text-accent-foreground hover:bg-opacity-90",
    outline: "border border-border bg-transparent text-foreground hover:bg-muted",
  }

  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2.5 text-base",
    lg: "px-6 py-3 text-lg",
  }

  return (
    <button
      className={`rounded-lg font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
