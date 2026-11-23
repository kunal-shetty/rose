"use client"

import { todayISO } from "@/lib/dates"
import { BloomButton } from "../shared/bloom-button"
import { BloomCard } from "../shared/bloom-card"
import { DateField } from "../shared/date-field"
import { Stepper } from "../shared/stepper"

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
    <BloomCard variant="glass" className="space-y-6 p-6">
      <div className="space-y-2 text-center">
        <div className="text-5xl">🗓️</div>
        <h2 className="font-serif text-2xl font-semibold text-foreground">Let's learn your rhythm</h2>
        <p className="text-sm text-muted-foreground">Best guesses are perfect — Rose learns as you log</p>
      </div>

      <div className="space-y-5">
        <DateField
          id="onboarding-last-period"
          label="When did your last period start?"
          value={lastPeriodStart}
          max={todayISO()}
          onChange={onLastPeriodChange}
        />

        <Stepper
          label="Usual cycle length"
          value={averageCycleLength}
          min={20}
          max={45}
          onChange={onCycleLengthChange}
          hint="Day 1 of one period to day 1 of the next. 28 is common, but everyone's different!"
        />

        <Stepper
          label="Period usually lasts"
          value={periodDuration}
          min={2}
          max={10}
          onChange={onPeriodDurationChange}
        />
      </div>

      <div className="flex gap-3">
        <BloomButton onClick={onPrev} variant="outline" className="flex-1">
          Back
        </BloomButton>
        <BloomButton onClick={onNext} disabled={!lastPeriodStart} className="flex-1">
          Next
        </BloomButton>
      </div>
    </BloomCard>
  )
}
