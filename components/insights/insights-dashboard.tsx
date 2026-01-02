"use client"

import { useEffect, useState } from "react"
import { storage, type UserProfile } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"

interface InsightsData {
  averageCycleLength: number
  averagePeriodDuration: number
  regularity: "very regular" | "regular" | "somewhat irregular" | "irregular"
  mostCommonSymptoms: Array<{ symptom: string; count: number }>
  totalPeriodsLogged: number
  predictedNextPeriod: string
}

interface InsightsDashboardProps {
  profile: UserProfile | null
}

const DAY = 24 * 60 * 60 * 1000

export function InsightsDashboard({ profile }: InsightsDashboardProps) {
  const [insights, setInsights] = useState<InsightsData | null>(null)

  useEffect(() => {
    if (!profile) return

    const periods = storage.getPeriods()

    if (!periods || periods.length === 0) {
      setInsights(null)
      return
    }

    // ✅ ALWAYS sort periods (latest → oldest)
    const sortedPeriods = [...periods].sort(
      (a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )

    // ======================
    // Cycle Lengths
    // ======================
    const cycleLengths: number[] = []

    for (let i = 1; i < sortedPeriods.length; i++) {
      const newer = new Date(sortedPeriods[i - 1].startDate)
      const older = new Date(sortedPeriods[i].startDate)
      const diff = Math.round(
        (newer.getTime() - older.getTime()) / DAY
      )

      // realistic bounds
      if (diff >= 20 && diff <= 45) {
        cycleLengths.push(diff)
      }
    }

    const averageCycleLength =
      cycleLengths.length > 0
        ? Math.round(
            cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length
          )
        : profile.averageCycleLength

    // ======================
    // Period Duration
    // ======================
    const durations = sortedPeriods
      .filter((p) => p.endDate)
      .map(
        (p) =>
          Math.round(
            (new Date(p.endDate!).getTime() -
              new Date(p.startDate).getTime()) /
              DAY
          ) + 1
      )

    const averagePeriodDuration =
      durations.length > 0
        ? Math.round(
            durations.reduce((a, b) => a + b, 0) / durations.length
          )
        : profile.periodDuration

    // ======================
    // Regularity (Std Deviation)
    // ======================
    let variance = 0
    if (cycleLengths.length > 1) {
      variance = Math.sqrt(
        cycleLengths.reduce(
          (sum, len) =>
            sum + Math.pow(len - averageCycleLength, 2),
          0
        ) / cycleLengths.length
      )
    }

    let regularity: InsightsData["regularity"]
    if (variance <= 1.5) regularity = "very regular"
    else if (variance <= 3) regularity = "regular"
    else if (variance <= 5) regularity = "somewhat irregular"
    else regularity = "irregular"

    // ======================
    // Symptoms
    // ======================
    const symptomCounts: Record<string, number> = {}

    sortedPeriods.forEach((p) => {
      p.symptoms.forEach((s) => {
        symptomCounts[s] = (symptomCounts[s] || 0) + 1
      })
    })

    const mostCommonSymptoms = Object.entries(symptomCounts)
      .map(([symptom, count]) => ({ symptom, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)

    // ======================
    // Next Period Prediction (MEDIAN)
    // ======================
    const recentCycles = [...cycleLengths]
      .slice(0, 3)
      .sort((a, b) => a - b)

    const medianCycle =
      recentCycles.length > 0
        ? recentCycles[Math.floor(recentCycles.length / 2)]
        : averageCycleLength

    const lastPeriod = sortedPeriods[0]
    const nextDate = new Date(lastPeriod.startDate)
    nextDate.setDate(nextDate.getDate() + medianCycle)

    const predictedNextPeriod = nextDate
      .toISOString()
      .split("T")[0]

    // ======================
    // Final State
    // ======================
    setInsights({
      averageCycleLength,
      averagePeriodDuration,
      regularity,
      mostCommonSymptoms,
      totalPeriodsLogged: sortedPeriods.length,
      predictedNextPeriod,
    })
  }, [profile])

  if (!insights) {
    return (
      <BloomCard className="text-center py-8">
        <p className="text-muted-foreground">
          Log more periods to see personalized insights about your patterns and
          trends
        </p>
      </BloomCard>
    )
  }

  const regularityColors = {
    "very regular": "bg-primary/20 text-primary",
    regular: "bg-secondary/20 text-secondary",
    "somewhat irregular": "bg-accent/20 text-accent",
    irregular: "bg-destructive/20 text-destructive",
  }

  return (
    <div className="space-y-3">
      <BloomCard className="space-y-3">
        <h3 className="font-serif text-lg">Your patterns</h3>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">
              Cycle regularity
            </span>
            <span
              className={`text-sm font-semibold px-3 py-1 rounded-full ${regularityColors[insights.regularity]}`}
            >
              {insights.regularity}
            </span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">
              Average cycle
            </span>
            <span className="font-semibold">
              {insights.averageCycleLength} days
            </span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">
              Average period
            </span>
            <span className="font-semibold">
              {insights.averagePeriodDuration} days
            </span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">
              Total logged
            </span>
            <span className="font-semibold">
              {insights.totalPeriodsLogged}
            </span>
          </div>
        </div>
      </BloomCard>

      {insights.mostCommonSymptoms.length > 0 && (
        <BloomCard className="space-y-3">
          <h3 className="font-serif text-lg">Most common symptoms</h3>

          {insights.mostCommonSymptoms.map(({ symptom, count }) => (
            <div key={symptom} className="flex justify-between items-center">
              <span>{symptom}</span>
              <span className="text-sm text-muted-foreground">
                {count}×
              </span>
            </div>
          ))}
        </BloomCard>
      )}

      <BloomCard variant="accent" className="space-y-2">
        <p className="text-sm text-muted-foreground">
          Next predicted period
        </p>
        <p className="text-lg font-semibold">
          {new Date(insights.predictedNextPeriod).toLocaleDateString(
            "en-US",
            {
              month: "long",
              day: "numeric",
              year: "numeric",
            }
          )}
        </p>
      </BloomCard>
    </div>
  )
}
