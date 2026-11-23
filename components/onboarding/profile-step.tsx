"use client"

import { BloomButton } from "../shared/bloom-button"
import { BloomCard } from "../shared/bloom-card"
import { fieldClass } from "../shared/date-field"

interface ProfileStepProps {
  name: string
  onNameChange: (name: string) => void
  onNext: () => void
  onPrev: () => void
}

export function ProfileStep({ name, onNameChange, onNext, onPrev }: ProfileStepProps) {
  return (
    <BloomCard variant="glass" className="space-y-6 p-6">
      <div className="space-y-2 text-center">
        <div className="text-5xl">👋</div>
        <h2 className="font-serif text-2xl font-semibold text-foreground">What should we call you?</h2>
        <p className="text-sm text-muted-foreground">A name, a nickname, anything cute works</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          onNext()
        }}
        className="space-y-6"
      >
        <input
          type="text"
          autoFocus
          maxLength={40}
          placeholder="e.g. Sunshine"
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          className={`${fieldClass} text-center text-lg`}
        />

        <p className="text-xs text-muted-foreground text-center">Totally optional — you can leave it blank 🤫</p>

        <div className="flex gap-3">
          <BloomButton onClick={onPrev} variant="outline" className="flex-1">
            Back
          </BloomButton>
          <BloomButton type="submit" className="flex-1">
            Next
          </BloomButton>
        </div>
      </form>
    </BloomCard>
  )
}
