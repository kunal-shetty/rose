"use client"

import { useEffect, useState } from "react"
import { storage, predictions, type UserProfile } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"

interface InsightsData {
  averageCycleLength: number
  averagePeriodDuration: number
  regularity: "very regular" | "regular" | "somewhat irregular" | "irregular"
  mostCommonSymptoms: Array<{ symptom: string; count: number }>
  mostCommonMoods: Array<{ mood: string; count: number }>
  totalPeriodsLogged: number
  predictedNextPeriod: string
  longestCycle: number
  shortestCycle: number
}

interface InsightsDashboardProps {
  profile: UserProfile | null
  refreshKey?: number
}

const DAY = 24 * 60 * 60 * 1000

export function InsightsDashboard({ profile, refreshKey }: InsightsDashboardProps) {
  const [insights, setInsights] = useState<InsightsData | null>(null)

  useEffect(() => {
    if (!profile) return

    const periods = storage.getPeriods()

    if (!periods || periods.length === 0) {
      setInsights(null)
      return
    }

    const sortedPeriods = [...periods].sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )

    // Cycle Lengths
    const cycleLengths: number[] = []
    for (let i = 1; i < sortedPeriods.length; i++) {
      const newer = new Date(sortedPeriods[i - 1].startDate)
      const older = new Date(sortedPeriods[i].startDate)
      const diff = Math.round((newer.getTime() - older.getTime()) / DAY)
      if (diff >= 20 && diff <= 45) cycleLengths.push(diff)
    }

    const averageCycleLength =
      cycleLengths.length > 0
        ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length)
        : profile.averageCycleLength

    const longestCycle = cycleLengths.length > 0 ? Math.max(...cycleLengths) : averageCycleLength
    const shortestCycle = cycleLengths.length > 0 ? Math.min(...cycleLengths) : averageCycleLength

    // Period Duration
    const durations = sortedPeriods
      .filter((p) => p.endDate)
      .map((p) => Math.round((new Date(p.endDate!).getTime() - new Date(p.startDate).getTime()) / DAY) + 1)

    const averagePeriodDuration =
      durations.length > 0
        ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
        : profile.periodDuration

    // Regularity
    let variance = 0
    if (cycleLengths.length > 1) {
      variance = Math.sqrt(
        cycleLengths.reduce((sum, len) => sum + Math.pow(len - averageCycleLength, 2), 0) /
          cycleLengths.length
      )
    }

    let regularity: InsightsData["regularity"]
    if (variance <= 1.5) regularity = "very regular"
    else if (variance <= 3) regularity = "regular"
    else if (variance <= 5) regularity = "somewhat irregular"
    else regularity = "irregular"

    // Symptoms
    const symptomCounts: Record<string, number> = {}
    sortedPeriods.forEach((p) => {
      p.symptoms.forEach((s) => {
        symptomCounts[s] = (symptomCounts[s] || 0) + 1
      })
    })
    const mostCommonSymptoms = Object.entries(symptomCounts)
      .map(([symptom, count]) => ({ symptom, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4)

    // Moods (from periods + daily cycles)
    const cycles = storage.getCycles()
    const moodCounts: Record<string, number> = {}
    sortedPeriods.forEach((p) => {
      if (p.mood) moodCounts[p.mood] = (moodCounts[p.mood] || 0) + 1
    })
    cycles.forEach((c) => {
      if (c.mood) moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1
    })
    const mostCommonMoods = Object.entries(moodCounts)
      .map(([mood, count]) => ({ mood, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)

    // Next Period Prediction
    const smartCycleLength = predictions.getSmartCycleLength(periods, profile.averageCycleLength)
    const predictedNextPeriod = predictions.getNextPeriodDate(
      sortedPeriods[0].startDate,
      smartCycleLength
    )

    setInsights({
      averageCycleLength,
      averagePeriodDuration,
      regularity,
      mostCommonSymptoms,
      mostCommonMoods,
      totalPeriodsLogged: sortedPeriods.length,
      predictedNextPeriod,
      longestCycle,
      shortestCycle,
    })
  }, [profile, refreshKey])

  if (!insights) {
    return (
      <BloomCard className="text-center py-8">
        <p className="text-4xl mb-3">📊</p>
        <p className="text-muted-foreground text-sm">
          Log your first period to unlock personalized insights about your patterns and trends.
        </p>
      </BloomCard>
    )
  }

  const regularityColors = {
    "very regular": "bg-green-100 text-green-700",
    regular: "bg-blue-100 text-blue-700",
    "somewhat irregular": "bg-orange-100 text-orange-700",
    irregular: "bg-red-100 text-red-700",
  }

  const moodEmojis: Record<string, string> = {
    Happy: "😊", Calm: "😌", Good: "🙂", Tired: "😴",
    Irritable: "😤", Sad: "😢", Anxious: "😰", Energized: "⚡",
  }

  return (
    <div className="space-y-3">
      {/* Predicted next period highlight */}
      <BloomCard variant="accent" className="space-y-1">
        <p className="text-xs text-muted-foreground font-medium">Next predicted period</p>
        <p className="text-xl font-serif font-semibold text-foreground">
          {new Date(insights.predictedNextPeriod + "T00:00:00").toLocaleDateString("en-US", {
            month: "long", day: "numeric", year: "numeric",
          })}
        </p>
        <p className="text-xs text-muted-foreground">Based on your {insights.totalPeriodsLogged} logged period{insights.totalPeriodsLogged !== 1 ? "s" : ""}</p>
      </BloomCard>

      {/* Cycle stats */}
      <BloomCard className="space-y-3">
        <h3 className="font-serif text-base">Cycle patterns</h3>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-muted/40 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{insights.averageCycleLength}</p>
            <p className="text-xs text-muted-foreground">avg cycle days</p>
          </div>
          <div className="bg-muted/40 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{insights.averagePeriodDuration}</p>
            <p className="text-xs text-muted-foreground">avg period days</p>
          </div>
          {insights.totalPeriodsLogged > 1 && (
            <>
              <div className="bg-muted/40 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-foreground">{insights.shortestCycle}</p>
                <p className="text-xs text-muted-foreground">shortest cycle</p>
              </div>
              <div className="bg-muted/40 rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-foreground">{insights.longestCycle}</p>
                <p className="text-xs text-muted-foreground">longest cycle</p>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-muted-foreground">Cycle regularity</span>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${regularityColors[insights.regularity]}`}>
            {insights.regularity}
          </span>
        </div>
      </BloomCard>

      {insights.mostCommonSymptoms.length > 0 && (
        <BloomCard className="space-y-3">
          <h3 className="font-serif text-base">Most common symptoms</h3>
          <div className="space-y-2">
            {insights.mostCommonSymptoms.map(({ symptom, count }) => (
              <div key={symptom} className="flex justify-between items-center">
                <span className="text-sm text-foreground">{symptom}</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 rounded-full bg-secondary/30 w-20">
                    <div
                      className="h-1.5 rounded-full bg-secondary"
                      style={{
                        width: `${Math.min(100, (count / insights.totalPeriodsLogged) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-6 text-right">{count}×</span>
                </div>
              </div>
            ))}
          </div>
        </BloomCard>
      )}

      {insights.mostCommonMoods.length > 0 && (
        <BloomCard className="space-y-3">
          <h3 className="font-serif text-base">Mood patterns</h3>
          <div className="flex flex-wrap gap-2">
            {insights.mostCommonMoods.map(({ mood, count }) => (
              <div key={mood} className="flex items-center gap-1 bg-muted/50 px-3 py-1.5 rounded-full">
                <span className="text-sm">{moodEmojis[mood] || "•"}</span>
                <span className="text-xs font-medium text-foreground">{mood}</span>
                <span className="text-xs text-muted-foreground">({count})</span>
              </div>
            ))}
          </div>
        </BloomCard>
      )}
    </div>
  )
}
