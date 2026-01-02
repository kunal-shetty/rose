"use client"

import { useState, useEffect } from "react"
import { storage, predictions, type UserProfile } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"

interface DayInfo {
  date: string
  dayOfMonth: number
  isCurrentMonth: boolean
  phase: "period" | "fertile" | "ovulation" | "normal"
  isPeriodLogged: boolean
}

interface MonthlyCalendarProps {
  profile: UserProfile
}

export function MonthlyCalendar({ profile }: MonthlyCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [days, setDays] = useState<DayInfo[]>([])
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  useEffect(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()

    // Get first day of month
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const periods = storage.getPeriods()
    const periodDates = new Set(periods.map((p) => p.startDate))

    const calendarDays: DayInfo[] = []

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate()
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      calendarDays.push({
        date: new Date(year, month - 1, prevMonthLastDay - i).toISOString().split("T")[0],
        dayOfMonth: prevMonthLastDay - i,
        isCurrentMonth: false,
        phase: "normal",
        isPeriodLogged: false,
      })
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day).toISOString().split("T")[0]
      const phase = predictions.getPhaseForDate(
        date,
        profile.lastPeriodStart,
        profile.averageCycleLength,
        profile.periodDuration,
      )
      calendarDays.push({
        date,
        dayOfMonth: day,
        isCurrentMonth: true,
        phase,
        isPeriodLogged: periodDates.has(date),
      })
    }

    // Next month days
    const remainingDays = 42 - calendarDays.length
    for (let day = 1; day <= remainingDays; day++) {
      calendarDays.push({
        date: new Date(year, month + 1, day).toISOString().split("T")[0],
        dayOfMonth: day,
        isCurrentMonth: false,
        phase: "normal",
        isPeriodLogged: false,
      })
    }

    setDays(calendarDays)
  }, [currentMonth, profile])

  const phaseColors = {
    period: "bg-[#d62828]/15 text-[#d62828] border-[#d62828]/40 font-semibold",
    fertile: "bg-[#f77f00]/15 text-[#f77f00] border-[#f77f00]/40 font-semibold",
    ovulation: "bg-[#fcbf49]/15 text-[#2d2424] border-[#fcbf49]/60 font-semibold",
    normal: "bg-[#e8f4f8]/60 text-[#2d2424] border-[#e8f4f8]/80 hover:bg-[#e8f4f8]",
  }

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  return (
    <BloomCard className="space-y-4 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="text-xl sm:text-2xl font-serif text-foreground">
          {currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </h2>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
            className="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-colors font-medium text-sm"
          >
            ← Prev
          </button>
          <button
            onClick={() => setCurrentMonth(new Date())}
            className="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-opacity-90 transition-colors text-sm font-medium"
          >
            Today
          </button>
          <button
            onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
            className="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-colors font-medium text-sm"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-muted/30 p-3 rounded-lg">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-3 h-3 flex-shrink-0 rounded-full bg-[#d62828]/40" />
          <span className="text-muted-foreground truncate">Period</span>
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-3 h-3 flex-shrink-0 rounded-full bg-[#fcbf49]/60" />
          <span className="text-muted-foreground truncate">Ovulation</span>
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-3 h-3 flex-shrink-0 rounded-full bg-[#f77f00]/40" />
          <span className="text-muted-foreground truncate">Fertile</span>
        </div>
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-3 h-3 flex-shrink-0 rounded-full bg-[#e8f4f8]/80" />
          <span className="text-muted-foreground truncate">Normal</span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="space-y-2 w-full">
        {/* Week days header */}
        <div className="grid grid-cols-7 gap-1">
          {weekDays.map((day) => (
            <div key={day} className="text-center text-xs font-bold text-muted-foreground py-2">
              {day.slice(0, 2)}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => (
            <button
              key={day.date}
              onClick={() => setSelectedDate(selectedDate === day.date ? null : day.date)}
              className={`aspect-square flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold border-2 transition-all hover:shadow-md active:scale-95 ${
                !day.isCurrentMonth ? "text-muted-foreground/30 opacity-20" : ""
              } ${phaseColors[day.phase]} ${selectedDate === day.date ? "ring-2 ring-primary ring-offset-2 shadow-lg" : ""}`}
            >
              <div className="relative w-full h-full flex items-center justify-center">
                {day.dayOfMonth}
                {day.isPeriodLogged && <div className="absolute top-0.5 right-0.5 w-1 h-1 bg-[#d62828] rounded-full" />}
              </div>
            </button>
          ))}
        </div>
      </div>
    </BloomCard>
  )
}
