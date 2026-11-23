"use client"

import { formatLong } from "@/lib/dates"
import { BloomButton } from "../shared/bloom-button"
import { BloomCard } from "../shared/bloom-card"

interface ConfirmStepProps {
  profile: {
    name: string
    lastPeriodStart: string
    averageCycleLength: number
    periodDuration: number
  }
  onComplete: () => void
  onPrev: () => void
}

export function ConfirmStep({ profile, onComplete, onPrev }: ConfirmStepProps) {
  const rows = [
    { emoji: "💁‍♀️", label: "Name", value: profile.name.trim() || "Anonymous" },
    { emoji: "🌷", label: "Last period", value: formatLong(profile.lastPeriodStart) },
    { emoji: "🔄", label: "Cycle length", value: `${profile.averageCycleLength} days` },
    { emoji: "🩸", label: "Period length", value: `${profile.periodDuration} days` },
  ]

  return (
    <BloomCard variant="glass" className="space-y-6 p-6">
      <div className="space-y-2 text-center">
        <div className="text-5xl animate-float">🎀</div>
        <h2 className="font-serif text-2xl font-semibold text-foreground">You're all set!</h2>
        <p className="text-sm text-muted-foreground">Here's what Rose will remember</p>
      </div>

      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-3 rounded-2xl bg-muted/60 px-4 py-3">
            <span className="text-xl">{r.emoji}</span>
            <span className="text-sm text-muted-foreground font-semibold">{r.label}</span>
            <span className="ml-auto text-sm font-bold text-foreground text-right">{r.value}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center">You can change any of this later in Settings</p>

      <div className="flex gap-3">
        <BloomButton onClick={onPrev} variant="outline" className="flex-1">
          Back
        </BloomButton>
        <BloomButton onClick={onComplete} variant="accent" className="flex-1">
          Start blooming ✨
        </BloomButton>
      </div>
    </BloomCard>
  )
}
