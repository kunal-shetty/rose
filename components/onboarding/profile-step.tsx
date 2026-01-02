"use client"

import { BloomButton } from "../shared/bloom-button"
import { BloomCard } from "../shared/bloom-card"

interface ProfileStepProps {
  name: string
  onNameChange: (name: string) => void
  onNext: () => void
  onPrev: () => void
}

export function ProfileStep({ name, onNameChange, onNext, onPrev }: ProfileStepProps) {
  return (
    <BloomCard className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-serif text-foreground">What's your name?</h2>
        <p className="text-sm text-muted-foreground">We'd love to know what to call you</p>
      </div>

      <input
        type="text"
        placeholder="Your name or nickname"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
      />

      <p className="text-xs text-muted-foreground italic">This is optional—you can also leave it blank for anonymity</p>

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
