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

export function InsightsDashboard({ profile }: InsightsDashboardProps) {
  const [insights, setInsights] = useState<InsightsData | null>(null)

  useEffect(() => {
    if (!profile) return

    const periods = storage.getPeriods()

    if (periods.length === 0) {
      setInsights(null)
      return
    }

    // Calculate average cycle length
    const cycleLengths: number[] = []
    for (let i = 1; i < periods.length; i++) {
      const prev = new Date(periods[i].startDate)
      const curr = new Date(periods[i - 1].startDate)
      const diff = Math.floor((curr.getTime() - prev.getTime()) / (24 * 60 * 60 * 1000))
      if (diff > 0 && diff < 60) cycleLengths.push(diff)
    }

    const avgCycleLength =
      cycleLengths.length > 0
        ? Math.round(cycleLengths.reduce((a, b) => a + b) / cycleLengths.length)
        : profile.averageCycleLength

    // Calculate average period duration
    const durations = periods
      .filter((p) => p.endDate)
      .map(
        (p) =>
          Math.ceil((new Date(p.endDate!).getTime() - new Date(p.startDate).getTime()) / (24 * 60 * 60 * 1000)) + 1,
      )

    const avgDuration =
      durations.length > 0 ? Math.round(durations.reduce((a, b) => a + b) / durations.length) : profile.periodDuration

    // Calculate regularity
    const variance =
      cycleLengths.length > 1
        ? Math.sqrt(cycleLengths.reduce((sum, len) => sum + Math.pow(len - avgCycleLength, 2), 0) / cycleLengths.length)
        : 0

    let regularity: InsightsData["regularity"] = "irregular"
    if (variance < 2) regularity = "very regular"
    else if (variance < 4) regularity = "regular"
    else if (variance < 6) regularity = "somewhat irregular"

    // Count symptoms
    const symptomCounts: Record<string, number> = {}
    periods.forEach((p) => {
      p.symptoms.forEach((s) => {
        symptomCounts[s] = (symptomCounts[s] || 0) + 1
      })
    })

    const mostCommonSymptoms = Object.entries(symptomCounts)
      .map(([symptom, count]) => ({ symptom, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)

    // Get predicted next period
    const lastPeriod = periods[0]
    const nextDate = new Date(lastPeriod.startDate)
    nextDate.setDate(nextDate.getDate() + avgCycleLength)
    const predictedNextPeriod = nextDate.toISOString().split("T")[0]

    setInsights({
      averageCycleLength: avgCycleLength,
      averagePeriodDuration: avgDuration,
      regularity,
      mostCommonSymptoms,
      totalPeriodsLogged: periods.length,
      predictedNextPeriod,
    })
  }, [profile])

  if (!insights) {
    return (
      <BloomCard className="text-center py-8">
        <p className="text-muted-foreground">
          Log more periods to see personalized insights about your patterns and trends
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
        <h3 className="font-serif text-lg text-foreground">Your patterns</h3>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Cycle regularity:</span>
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${regularityColors[insights.regularity]}`}>
              {insights.regularity.charAt(0).toUpperCase() + insights.regularity.slice(1)}
            </span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Average cycle:</span>
            <span className="text-sm font-semibold text-foreground">{insights.averageCycleLength} days</span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Average period:</span>
            <span className="text-sm font-semibold text-foreground">{insights.averagePeriodDuration} days</span>
          </div>

          <div className="h-px bg-border" />

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Total logged:</span>
            <span className="text-sm font-semibold text-foreground">{insights.totalPeriodsLogged}</span>
          </div>
        </div>
      </BloomCard>

      {insights.mostCommonSymptoms.length > 0 && (
        <BloomCard className="space-y-3">
          <h3 className="font-serif text-lg text-foreground">Most common symptoms</h3>
          <div className="space-y-2">
            {insights.mostCommonSymptoms.map(({ symptom, count }) => (
              <div key={symptom} className="flex justify-between items-center">
                <span className="text-sm text-foreground">{symptom}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-secondary h-full"
                      style={{
                        width: `${(count / insights.totalPeriodsLogged) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-8">{count}x</span>
                </div>
              </div>
            ))}
          </div>
        </BloomCard>
      )}

      <BloomCard variant="accent" className="space-y-2">
        <p className="text-sm text-muted-foreground">Next predicted period</p>
        <p className="text-lg font-semibold text-foreground">
          {new Date(insights.predictedNextPeriod).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </BloomCard>
    </div>
  )
}
