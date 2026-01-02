"use client"

import { BloomButton } from "../shared/bloom-button"

interface WelcomeStepProps {
  onNext: () => void
}

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <div className="space-y-8 text-center">
      <div className="space-y-4">
        <div className="inline-block p-6 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl">
          <div className="text-5xl font-serif text-primary">BloomDays</div>
        </div>
        <h1 className="text-3xl font-serif text-foreground">Welcome to your period journey</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          A warm, personal space designed just for you. Track your cycle, understand your body, and feel supported every
          step of the way.
        </p>
      </div>

      <div className="space-y-3 text-left bg-card border border-border rounded-lg p-6">
        <div className="flex gap-3">
          <div className="flex-shrink-0 text-accent text-xl">✧</div>
          <p className="text-sm text-foreground">All your data stays on your device—complete privacy, always</p>
        </div>
        <div className="flex gap-3">
          <div className="flex-shrink-0 text-secondary text-xl">✧</div>
          <p className="text-sm text-foreground">
            Gentle predictions and insights to help you understand your patterns
          </p>
        </div>
        <div className="flex gap-3">
          <div className="flex-shrink-0 text-primary text-xl">✧</div>
          <p className="text-sm text-foreground">Made with care—because your wellness matters</p>
        </div>
      </div>

      <BloomButton onClick={onNext} size="lg" className="w-full">
        Let's get started
      </BloomButton>
    </div>
  )
}
