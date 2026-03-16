"use client"

import { useState } from "react"
import { BloomCard } from "../shared/bloom-card"

interface WellnessTip {
  title: string
  description: string
  icon: string
  phase: string
}

const tips: WellnessTip[] = [
  {
    title: "Stay Hydrated",
    description: "Your body is basically a dramatic houseplant right now. Water it and it will complain less.",
    icon: "🧃",
    phase: "period",
  },
  {
    title: "Move a Little",
    description: "No marathons today. A slow walk or lazy stretch counts — and your cramps will respect that.",
    icon: "🚶‍♀️",
    phase: "period",
  },
  {
    title: "Iron-Rich Foods",
    description: "Iron-rich food = more energy. Yes, eating properly is technically self-care and not just surviving.",
    icon: "🍲",
    phase: "period",
  },
  {
    title: "Prioritise Sleep",
    description: "Your only task right now is to sleep, rest, and ignore anyone who says 'just wake up early.'",
    icon: "🛌",
    phase: "period",
  },
  {
    title: "Breathe Deep",
    description: "Deep breaths in, dramatic thoughts out. The world is not ending. Probably.",
    icon: "💭",
    phase: "any",
  },
  {
    title: "Fertile Window",
    description: "Your energy tends to peak now. Great time to tackle big projects or try something new.",
    icon: "🌸",
    phase: "fertile",
  },
  {
    title: "Ovulation Boost",
    description: "You may feel more social and confident today. Lean into it — it's real, not imaginary.",
    icon: "✨",
    phase: "ovulation",
  },
  {
    title: "Luteal Self-Care",
    description: "Mood dips are normal in the second half of your cycle. Reduce stress and be kind to yourself.",
    icon: "🫶",
    phase: "normal",
  },
]

export function WellnessTips() {
  const [expanded, setExpanded] = useState<number | null>(null)

  // Show 4 tips
  const visibleTips = tips.slice(0, 4)

  return (
    <div className="space-y-3 w-full">
      <h2 className="text-lg sm:text-xl font-serif text-foreground">Wellness suggestions</h2>
      <div className="grid grid-cols-2 gap-3">
        {visibleTips.map((tip, idx) => (
          <BloomCard
            key={idx}
            variant="secondary"
            className="hover:shadow-md transition-all cursor-pointer"
            onClick={() => setExpanded(expanded === idx ? null : idx)}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{tip.icon}</span>
                <span className="text-muted-foreground text-xs">{expanded === idx ? "▲" : "▼"}</span>
              </div>
              <h3 className="font-semibold text-sm text-foreground">{tip.title}</h3>
              {expanded === idx ? (
                <p className="text-xs text-muted-foreground leading-relaxed">{tip.description}</p>
              ) : (
                <p className="text-xs text-muted-foreground line-clamp-2">{tip.description}</p>
              )}
            </div>
          </BloomCard>
        ))}
      </div>
    </div>
  )
}
