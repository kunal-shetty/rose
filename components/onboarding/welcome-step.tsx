"use client"

import { BloomButton } from "../shared/bloom-button"
import { BloomCard } from "../shared/bloom-card"

interface WelcomeStepProps {
  onNext: () => void
}

const PERKS = [
  { emoji: "🔒", text: "Everything stays on your phone — total privacy, always" },
  { emoji: "🔮", text: "Gentle predictions to help you understand your patterns" },
  { emoji: "💗", text: "Made with care, because your wellness matters" },
]

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <div className="space-y-8 text-center">
      <div className="space-y-4">
        <div className="text-7xl animate-float">🌹</div>
        <h1 className="font-serif text-4xl font-semibold text-foreground leading-tight">
          Hi there, <br />
          welcome to <span className="text-primary-ink">Rose</span>
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed max-w-xs mx-auto">
          Your cosy little space to track your cycle, understand your body, and feel supported.
        </p>
      </div>

      <BloomCard variant="glass" className="space-y-3 text-left">
        {PERKS.map((p, i) => (
          <div
            key={p.text}
            className="flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-500 fill-mode-both"
            style={{ animationDelay: `${150 + i * 120}ms` }}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-xl">
              {p.emoji}
            </span>
            <p className="text-sm font-semibold text-foreground">{p.text}</p>
          </div>
        ))}
      </BloomCard>

      <BloomButton onClick={onNext} variant="accent" size="lg" className="w-full">
        Let's get started 🌸
      </BloomButton>
    </div>
  )
}
