"use client"

import { InsightsDashboard } from "../insights/insights-dashboard"

export function InsightsView() {
  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-serif text-3xl font-semibold text-foreground">Insights ✨</h1>
        <p className="text-sm text-muted-foreground font-medium">What your body has been telling you</p>
      </header>
      <InsightsDashboard />
    </div>
  )
}
