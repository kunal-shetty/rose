"use client"

import { useEffect, useState } from "react"
import { useProfile } from "@/hooks/use-bloom-storage"
import { storage, type PeriodData } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"
import { PeriodTracker } from "../tracking/period-tracker"
import { CycleStats } from "../tracking/cycle-stats"
import { QuickTracker } from "../tracking/quick-tracker"
import { MonthlyCalendar } from "./monthly-calendar"
import { InsightsDashboard } from "../insights/insights-dashboard"
import { WellnessTips } from "./wellness-tips"

export function DashboardView() {
  const { profile, isLoaded } = useProfile()
  const [refreshKey, setRefreshKey] = useState(0)
  const [recentPeriods, setRecentPeriods] = useState<PeriodData[]>([])

  useEffect(() => {
    if (isLoaded) {
      const periods = storage
        .getPeriods()
        .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
      setRecentPeriods(periods.slice(0, 3))
    }
  }, [isLoaded, refreshKey])

  const handleRefresh = () => setRefreshKey((k) => k + 1)

  if (!isLoaded || !profile) {
    return (
      <div className="p-4 text-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 pb-24 w-full max-w-2xl mx-auto">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl sm:text-4xl font-serif text-foreground">
          Hey, {profile.name || "you"} 🌸
        </h1>
      </div>

      {/* Cycle Stats */}
      <CycleStats profile={profile} refreshKey={refreshKey} />

      {/* Daily Check-in */}
      <QuickTracker onLogged={handleRefresh} />

      {/* Log Period */}
      <div className="space-y-2">
        <h2 className="text-base font-semibold text-foreground">Period logging</h2>
        <PeriodTracker onPeriodSaved={handleRefresh} />
      </div>

      {/* Monthly Calendar */}
      <MonthlyCalendar profile={profile} refreshKey={refreshKey} />

      {/* Insights Section */}
      <div className="space-y-3 w-full">
        <h2 className="text-lg sm:text-xl font-serif text-foreground">Your insights</h2>
        <InsightsDashboard profile={profile} refreshKey={refreshKey} />
      </div>

      {/* Wellness Tips */}
      <WellnessTips />

      {/* Recent Periods */}
      {recentPeriods.length > 0 && (
        <div className="space-y-3 w-full">
          <h2 className="text-lg sm:text-xl font-serif text-foreground">Recent logs</h2>
          <div className="space-y-2">
            {recentPeriods.map((period) => (
              <BloomCard key={period.id} variant="secondary" className="hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      {new Date(period.startDate + "T00:00:00").toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    {period.mood && (
                      <p className="text-xs text-primary font-medium">Mood: {period.mood}</p>
                    )}
                    {period.symptoms && period.symptoms.length > 0 && (
                      <p className="text-xs text-muted-foreground line-clamp-1">{period.symptoms.join(", ")}</p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-full flex-shrink-0 ${
                      period.flowLevel === "light"
                        ? "bg-yellow-100 text-yellow-700"
                        : period.flowLevel === "medium"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {period.flowLevel.charAt(0).toUpperCase() + period.flowLevel.slice(1)}
                  </span>
                </div>
              </BloomCard>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
