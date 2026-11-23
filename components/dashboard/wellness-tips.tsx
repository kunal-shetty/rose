"use client"

import { useState } from "react"
import { PHASES, TIPS, type Phase } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { BloomCard } from "../shared/bloom-card"

export function WellnessTips({ phase }: { phase: Phase }) {
  const [expanded, setExpanded] = useState<number | null>(null)

  // tips for the current phase first, then general ones
  const matching = TIPS.filter((t) => t.phases !== "any" && t.phases.includes(phase))
  const general = TIPS.filter((t) => t.phases === "any")
  const visibleTips = [...matching, ...general].slice(0, 4)

  return (
    <section className="space-y-3 w-full">
      <div className="flex items-baseline justify-between">
        <h2 className="font-serif text-xl font-semibold text-foreground">Little care notes</h2>
        <span className="text-xs font-bold text-muted-foreground">
          for your {PHASES[phase].label.toLowerCase()} {PHASES[phase].emoji}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {visibleTips.map((tip, idx) => {
          const open = expanded === idx
          return (
            <BloomCard
              key={tip.title}
              variant={idx % 2 === 0 ? "soft" : "secondary"}
              role="button"
              tabIndex={0}
              aria-expanded={open}
              className={cn(
                "cursor-pointer transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] p-4",
                open && "col-span-2",
              )}
              onClick={() => setExpanded(open ? null : idx)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  setExpanded(open ? null : idx)
                }
              }}
            >
              <div className="space-y-1.5">
                <span className="text-3xl block">{tip.icon}</span>
                <h3 className="font-bold text-sm text-foreground">{tip.title}</h3>
                <p className={cn("text-xs text-muted-foreground leading-relaxed", !open && "line-clamp-2")}>
                  {tip.description}
                </p>
              </div>
            </BloomCard>
          )
        })}
      </div>
    </section>
  )
}
