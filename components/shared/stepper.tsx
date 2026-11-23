"use client"

import { Minus, Plus } from "lucide-react"

interface StepperProps {
  label: string
  value: number
  min: number
  max: number
  unit?: string
  hint?: string
  onChange: (value: number) => void
}

/** Big friendly +/- number picker. */
export function Stepper({ label, value, min, max, unit = "days", hint, onChange }: StepperProps) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)))
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold text-foreground">{label}</p>
      <div className="flex items-center justify-between gap-3 rounded-3xl bg-muted/60 p-2">
        <button
          type="button"
          onClick={() => set(value - 1)}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="h-12 w-12 rounded-full bg-card border-2 border-border flex items-center justify-center text-primary-ink active:scale-90 transition-transform disabled:opacity-40"
        >
          <Minus className="h-5 w-5" strokeWidth={3} />
        </button>
        <div className="text-center" aria-live="polite">
          <span key={value} className="inline-block font-serif text-3xl font-semibold text-foreground animate-pop">
            {value}
          </span>
          <span className="ml-1.5 text-sm font-semibold text-muted-foreground">{unit}</span>
        </div>
        <button
          type="button"
          onClick={() => set(value + 1)}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-glow active:scale-90 transition-transform disabled:opacity-40"
        >
          <Plus className="h-5 w-5" strokeWidth={3} />
        </button>
      </div>
      {hint && <p className="text-xs text-muted-foreground px-1">{hint}</p>}
    </div>
  )
}
