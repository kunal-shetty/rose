"use client"

import { BookHeart, CalendarHeart, House, Settings, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

export type DashboardTab = "home" | "calendar" | "insights" | "history" | "settings"

interface DashboardNavProps {
  currentTab: DashboardTab
  onTabChange: (tab: DashboardTab) => void
}

const TABS: Array<{ id: DashboardTab; label: string; Icon: typeof House }> = [
  { id: "home", label: "Home", Icon: House },
  { id: "calendar", label: "Calendar", Icon: CalendarHeart },
  { id: "insights", label: "Insights", Icon: Sparkles },
  { id: "history", label: "History", Icon: BookHeart },
  { id: "settings", label: "Settings", Icon: Settings },
]

export function DashboardNav({ currentTab, onTabChange }: DashboardNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-safe pointer-events-none">
      <div className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-1 rounded-full border border-border/70 bg-card/85 p-1.5 shadow-glow backdrop-blur-lg">
        {TABS.map(({ id, label, Icon }) => {
          const active = currentTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              aria-current={active ? "page" : undefined}
              aria-label={label}
              className={cn(
                "flex flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[10px] font-bold transition-all duration-300 active:scale-90",
                active ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className={cn("h-5 w-5 transition-transform", active && "scale-110")} strokeWidth={active ? 2.5 : 2} />
              <span>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
