"use client"

import { useMemo } from "react"
import { ChevronRight } from "lucide-react"
import { useBloomData } from "@/hooks/use-bloom-storage"
import { getCycleContext } from "@/lib/cycle"
import { AFFIRMATIONS } from "@/lib/constants"
import { diffDays, todayISO } from "@/lib/dates"
import { CycleStats } from "../tracking/cycle-stats"
import { QuickTracker } from "../tracking/quick-tracker"
import { PeriodTracker } from "../tracking/period-tracker"
import { WellnessTips } from "./wellness-tips"
import type { DashboardTab } from "./dashboard-nav"

function greeting(hour: number) {
  if (hour < 5) return { text: "Up late", emoji: "🌙" }
  if (hour < 12) return { text: "Good morning", emoji: "☀️" }
  if (hour < 17) return { text: "Good afternoon", emoji: "🌤️" }
  if (hour < 21) return { text: "Good evening", emoji: "🌇" }
  return { text: "Sweet dreams soon", emoji: "🌙" }
}

export function DashboardView({ onNavigate }: { onNavigate?: (tab: DashboardTab) => void }) {
  const { profile, periods } = useBloomData()
  const ctx = useMemo(() => (profile ? getCycleContext(profile, periods) : null), [profile, periods])

  if (!profile || !ctx) return null

  const hello = greeting(new Date().getHours())
  const affirmation = AFFIRMATIONS[Math.abs(diffDays("2024-01-01", todayISO())) % AFFIRMATIONS.length]
  const name = profile.name && profile.name !== "You" ? profile.name : ""

  return (
    <div className="space-y-5 w-full">
      <header className="space-y-1 pt-1">
        <p className="text-sm font-bold text-muted-foreground">
          {hello.text} {hello.emoji}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-foreground">
          {name ? (
            <>
              Hey, <span className="text-primary-ink">{name}</span> 🌸
            </>
          ) : (
            <>Hey you 🌸</>
          )}
        </h1>
        <p className="text-sm text-muted-foreground font-medium">{affirmation}</p>
      </header>

      <CycleStats />

      <QuickTracker />

      <PeriodTracker />

      <button
        type="button"
        onClick={() => onNavigate?.("calendar")}
        className="flex w-full items-center gap-3 rounded-3xl border border-border/70 bg-card px-4 py-3.5 text-left transition-all hover:-translate-y-0.5 active:scale-[0.98]"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary/25 text-2xl">🗓️</span>
        <span className="flex-1">
          <span className="block text-sm font-bold text-foreground">Peek at your calendar</span>
          <span className="block text-xs text-muted-foreground">See predictions & log any day</span>
        </span>
        <ChevronRight className="h-5 w-5 text-muted-foreground" />
      </button>

      <WellnessTips phase={ctx.phase} />
    </div>
  )
}
