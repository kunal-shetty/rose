"use client"

import { useState } from "react"
import { Petals } from "../shared/petals"
import { DashboardNav, type DashboardTab } from "./dashboard-nav"
import { DashboardView } from "./dashboard-view"
import { CalendarView } from "./calendar-view"
import { InsightsView } from "./insights-view"
import { TrackingView } from "./tracking-view"
import { SettingsView } from "./settings-view"

export function DashboardLayout() {
  const [currentTab, setCurrentTab] = useState<DashboardTab>("home")

  const goTo = (tab: DashboardTab) => {
    setCurrentTab(tab)
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }

  return (
    <div className="min-h-dvh">
      <Petals count={6} />
      <main
        key={currentTab}
        className="mx-auto w-full max-w-2xl px-4 sm:px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-32 animate-in fade-in slide-in-from-bottom-2 duration-300"
      >
        {currentTab === "home" && <DashboardView onNavigate={goTo} />}
        {currentTab === "calendar" && <CalendarView />}
        {currentTab === "insights" && <InsightsView />}
        {currentTab === "history" && <TrackingView />}
        {currentTab === "settings" && <SettingsView />}
      </main>
      <DashboardNav currentTab={currentTab} onTabChange={goTo} />
    </div>
  )
}
