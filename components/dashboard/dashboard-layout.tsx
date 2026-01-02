"use client"

import { useState } from "react"
import { useProfile } from "@/hooks/use-bloom-storage"
import { DashboardNav } from "./dashboard-nav"
import { DashboardView } from "./dashboard-view"
import { TrackingView } from "./tracking-view"
import { SettingsView } from "./settings-view"

type DashboardTab = "home" | "tracking" | "settings"

export function DashboardLayout() {
  const { profile } = useProfile()
  const [currentTab, setCurrentTab] = useState<DashboardTab>("home")

  return (
    <div className="min-h-screen bg-background">
      <div className="pb-24 pt-6 px-2">
        {currentTab === "home" && <DashboardView />}
        {currentTab === "tracking" && <TrackingView />}
        {currentTab === "settings" && <SettingsView />}
      </div>
      <DashboardNav currentTab={currentTab} onTabChange={setCurrentTab} />
    </div>
  )
}
