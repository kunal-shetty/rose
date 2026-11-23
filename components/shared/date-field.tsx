import type React from "react"
import { cn } from "@/lib/utils"

interface DateFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label: React.ReactNode
  onChange: (value: string) => void
}

export const fieldClass =
  "w-full rounded-2xl border-2 border-border bg-card px-4 py-3 text-foreground font-semibold placeholder:text-muted-foreground/70 placeholder:font-medium focus:outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/15 transition-all"

export function DateField({ label, onChange, className, id, ...props }: DateFieldProps) {
  return (
    <label className="block space-y-1.5" htmlFor={id}>
      <span className="text-sm font-bold text-foreground">{label}</span>
      <input
        id={id}
        type="date"
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldClass, "text-sm", className)}
        {...props}
      />
    </label>
  )
}
