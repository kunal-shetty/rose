"use client"

import { useEffect, useState } from "react"
import { predictions, type UserProfile } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"

interface CycleStatsProps {
  profile: UserProfile | null
}

export function CycleStats({ profile }: CycleStatsProps) {
  const [stats, setStats] = useState({
    nextPeriod: "",
    ovulationDate: "",
    daysUntilPeriod: 0,
    currentPhase: "normal",
  })

  useEffect(() => {
    if (!profile) return

    const nextPeriod = predictions.getNextPeriodDate(profile.lastPeriodStart, profile.averageCycleLength)
    const ovulationDate = predictions.getOvulationDate(profile.lastPeriodStart, profile.averageCycleLength)
    const today = new Date().toISOString().split("T")[0]
    const nextDate = new Date(nextPeriod)
    const todayDate = new Date(today)
    const daysUntil = Math.ceil((nextDate.getTime() - todayDate.getTime()) / (24 * 60 * 60 * 1000))
    const currentPhase = predictions.getPhaseForDate(
      today,
      profile.lastPeriodStart,
      profile.averageCycleLength,
      profile.periodDuration,
    )

    setStats({
      nextPeriod,
      ovulationDate,
      daysUntilPeriod: Math.max(0, daysUntil),
      currentPhase,
    })
  }, [profile])

  if (!profile) return null

  const phaseColors = {
    period: "bg-destructive/10 text-destructive",
    fertile: "bg-accent/10 text-accent",
    ovulation: "bg-secondary/10 text-secondary",
    normal: "bg-primary/10 text-primary",
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  return (
    <div className="space-y-3">
      <BloomCard className="space-y-3">
        <h3 className="font-serif text-lg text-foreground">Your cycle at a glance</h3>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Current phase:</span>
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${phaseColors[stats.currentPhase]}`}>
              {stats.currentPhase.charAt(0).toUpperCase() + stats.currentPhase.slice(1)}
            </span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Days until next period:</span>
            <span className="text-sm font-semibold text-foreground">{stats.daysUntilPeriod} days</span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Next period:</span>
            <span className="text-sm font-semibold text-foreground">{formatDate(stats.nextPeriod)}</span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Ovulation:</span>
            <span className="text-sm font-semibold text-foreground">{formatDate(stats.ovulationDate)}</span>
          </div>
        </div>
      </BloomCard>
    </div>
  )
}
