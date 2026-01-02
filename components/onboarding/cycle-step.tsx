"use client"

import { BloomButton } from "../shared/bloom-button"
import { BloomCard } from "../shared/bloom-card"

interface CycleStepProps {
  lastPeriodStart: string
  averageCycleLength: number
  periodDuration: number
  onLastPeriodChange: (date: string) => void
  onCycleLengthChange: (length: number) => void
  onPeriodDurationChange: (duration: number) => void
  onNext: () => void
  onPrev: () => void
}

export function CycleStep({
  lastPeriodStart,
  averageCycleLength,
  periodDuration,
  onLastPeriodChange,
  onCycleLengthChange,
  onPeriodDurationChange,
  onNext,
  onPrev,
}: CycleStepProps) {
  return (
    <BloomCard className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-serif text-foreground">Let's understand your cycle</h2>
        <p className="text-sm text-muted-foreground">These details help us predict your patterns</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground block">When did your last period start?</label>
          <input
            type="date"
            value={lastPeriodStart}
            onChange={(e) => onLastPeriodChange(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground block">
              Average cycle length: <span className="text-primary font-semibold">{averageCycleLength} days</span>
            </label>
            <input
              type="range"
              min="20"
              max="40"
              value={averageCycleLength}
              onChange={(e) => onCycleLengthChange(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <p className="text-xs text-muted-foreground">The typical is 28 days, but every person is different</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground block">
              Period duration: <span className="text-secondary font-semibold">{periodDuration} days</span>
            </label>
            <input
              type="range"
              min="2"
              max="10"
              value={periodDuration}
              onChange={(e) => onPeriodDurationChange(Number(e.target.value))}
              className="w-full accent-secondary"
            />
            <p className="text-xs text-muted-foreground">How many days your period typically lasts</p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <BloomButton onClick={onPrev} variant="outline" className="flex-1">
          Back
        </BloomButton>
        <BloomButton onClick={onNext} className="flex-1">
          Next
        </BloomButton>
      </div>
    </BloomCard>
  )
}
