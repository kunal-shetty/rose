"use client"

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
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00")
    return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
  }

  return (
    <BloomCard className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-serif text-foreground">You're all set!</h2>
        <p className="text-sm text-muted-foreground">Here's what we'll remember about you</p>
      </div>

      <div className="space-y-3 bg-background rounded-lg p-4">
        <div className="flex justify-between items-start">
          <span className="text-sm text-muted-foreground">Your name:</span>
          <span className="text-sm font-medium text-foreground">{profile.name || "Anonymous"}</span>
        </div>
        <div className="h-px bg-border" />
        <div className="flex justify-between items-start">
          <span className="text-sm text-muted-foreground">Last period:</span>
          <span className="text-sm font-medium text-foreground">{formatDate(profile.lastPeriodStart)}</span>
        </div>
        <div className="h-px bg-border" />
        <div className="flex justify-between items-start">
          <span className="text-sm text-muted-foreground">Cycle length:</span>
          <span className="text-sm font-medium text-foreground">{profile.averageCycleLength} days</span>
        </div>
        <div className="h-px bg-border" />
        <div className="flex justify-between items-start">
          <span className="text-sm text-muted-foreground">Period duration:</span>
          <span className="text-sm font-medium text-foreground">{profile.periodDuration} days</span>
        </div>
      </div>

      <p className="text-xs text-muted-foreground italic">You can update these details anytime in your settings</p>

      <div className="flex gap-3 pt-4">
        <BloomButton onClick={onPrev} variant="outline" className="flex-1">
          Back
        </BloomButton>
        <BloomButton onClick={onComplete} className="flex-1">
          Continue
        </BloomButton>
      </div>
    </BloomCard>
  )
}
