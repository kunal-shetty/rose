"use client"

import { useEffect, useState } from "react"
import { storage, predictions, type UserProfile } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"

interface CycleStatsProps {
  profile: UserProfile | null
  refreshKey?: number
}

export function CycleStats({ profile, refreshKey }: CycleStatsProps) {
  const [stats, setStats] = useState({
    nextPeriod: "",
    ovulationDate: "",
    fertileStart: "",
    fertileEnd: "",
    daysUntilPeriod: 0,
    currentPhase: "normal" as "period" | "fertile" | "ovulation" | "normal",
    dayInCycle: 1,
    cycleLength: 28,
  })

  useEffect(() => {
    if (!profile) return

    const periods = storage.getPeriods()
    // Use smart cycle length if enough data, else fall back to profile setting
    const smartCycleLength = predictions.getSmartCycleLength(periods, profile.averageCycleLength)

    // Always use the most recent period start from actual logs if available
    const sortedPeriods = [...periods].sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )
    const effectiveLastStart =
      sortedPeriods.length > 0 ? sortedPeriods[0].startDate : profile.lastPeriodStart

    const today = new Date().toISOString().split("T")[0]
    const nextPeriod = predictions.getNextPeriodDate(effectiveLastStart, smartCycleLength)
    const ovulationDate = predictions.getOvulationDate(effectiveLastStart, smartCycleLength)
    const fertile = predictions.getFertileWindow(effectiveLastStart, smartCycleLength)
    const daysUntil = predictions.getDaysUntilNextPeriod(effectiveLastStart, smartCycleLength)
    const currentPhase = predictions.getPhaseForDate(
      today,
      effectiveLastStart,
      smartCycleLength,
      profile.periodDuration,
    )
    const dayInCycle = predictions.getCurrentDayInCycle(effectiveLastStart, smartCycleLength)

    setStats({
      nextPeriod,
      ovulationDate,
      fertileStart: fertile.start,
      fertileEnd: fertile.end,
      daysUntilPeriod: Math.max(0, daysUntil),
      currentPhase,
      dayInCycle,
      cycleLength: smartCycleLength,
    })
  }, [profile, refreshKey])

  if (!profile) return null

  const phaseColors = {
    period: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    fertile: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    ovulation: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    normal: "bg-primary/10 text-primary",
  }

  const phaseDescriptions = {
    period: "Your period is here — rest and take care",
    fertile: "Fertile window — increased pregnancy chance",
    ovulation: "Ovulation day — peak fertility",
    normal: "Follicular or luteal phase",
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—"
    const date = new Date(dateStr + "T00:00:00")
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  // Cycle ring progress
  const progressPercent = Math.round(((stats.dayInCycle - 1) / stats.cycleLength) * 100)

  return (
    <div className="space-y-3">
      <BloomCard className="space-y-4">
        <h3 className="font-serif text-lg text-foreground">Your cycle at a glance</h3>

        {/* Cycle ring */}
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 flex-shrink-0">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="6" fill="none" className="text-muted/30" />
              <circle
                cx="40" cy="40" r="32"
                stroke="currentColor" strokeWidth="6" fill="none"
                strokeLinecap="round"
                className={
                  stats.currentPhase === "period" ? "text-red-500" :
                  stats.currentPhase === "ovulation" ? "text-yellow-500" :
                  stats.currentPhase === "fertile" ? "text-orange-500" :
                  "text-primary"
                }
                strokeDasharray={`${2 * Math.PI * 32}`}
                strokeDashoffset={`${2 * Math.PI * 32 * (1 - progressPercent / 100)}`}
                style={{ transition: "stroke-dashoffset 0.5s ease" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-bold text-foreground leading-none">{stats.dayInCycle}</span>
              <span className="text-[10px] text-muted-foreground">day</span>
            </div>
          </div>

          <div className="flex-1 space-y-1">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${phaseColors[stats.currentPhase]}`}>
              {stats.currentPhase.charAt(0).toUpperCase() + stats.currentPhase.slice(1)} phase
            </span>
            <p className="text-xs text-muted-foreground">{phaseDescriptions[stats.currentPhase]}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Next period</span>
            <div className="text-right">
              <span className="text-sm font-semibold text-foreground">{formatDate(stats.nextPeriod)}</span>
              <span className="text-xs text-muted-foreground ml-2">({stats.daysUntilPeriod}d away)</span>
            </div>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Ovulation</span>
            <span className="text-sm font-semibold text-foreground">{formatDate(stats.ovulationDate)}</span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Fertile window</span>
            <span className="text-sm font-semibold text-foreground">
              {formatDate(stats.fertileStart)} – {formatDate(stats.fertileEnd)}
            </span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Cycle length</span>
            <span className="text-sm font-semibold text-foreground">{stats.cycleLength} days</span>
          </div>
        </div>
      </BloomCard>
    </div>
  )
}
