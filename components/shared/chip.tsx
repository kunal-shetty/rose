import type React from "react"
import { cn } from "@/lib/utils"

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  tone?: "primary" | "secondary" | "accent"
}

const selectedTone = {
  primary: "bg-primary text-primary-foreground border-primary shadow-glow",
  secondary: "bg-secondary text-secondary-foreground border-secondary",
  accent: "bg-accent text-accent-foreground border-accent",
}

/** Toggleable pill used for moods, symptoms and flow levels. */
export function Chip({ selected, tone = "primary", className, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "rounded-2xl border-2 px-3 py-2 text-xs font-bold transition-all duration-200 active:scale-95",
        selected
          ? cn(selectedTone[tone], "animate-pop")
          : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-primary-soft/40",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
