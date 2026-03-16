"use client"

import { useState, useEffect } from "react"
import { storage, predictions, type UserProfile, type CycleData } from "@/lib/storage"
import { BloomCard } from "../shared/bloom-card"

interface DayInfo {
  date: string
  dayOfMonth: number
  isCurrentMonth: boolean
  phase: CycleData["type"]
  isPeriodLogged: boolean
  mood?: string
  hasSymptoms: boolean
  isToday: boolean
}

interface MonthlyCalendarProps {
  profile: UserProfile
  refreshKey?: number
}

export function MonthlyCalendar({ profile, refreshKey }: MonthlyCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [days, setDays] = useState<DayInfo[]>([])
  const [selectedDay, setSelectedDay] = useState<DayInfo | null>(null)

  useEffect(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()

    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const periods = storage.getPeriods()
    const cycles = storage.getCycles()

    // Build a set of logged period dates (including ranges)
    const periodDates = new Set<string>()
    periods.forEach((p) => {
      const start = new Date(p.startDate + "T00:00:00")
      const end = p.endDate ? new Date(p.endDate + "T00:00:00") : start
      const cur = new Date(start)
      while (cur <= end) {
        periodDates.add(cur.toISOString().split("T")[0])
        cur.setDate(cur.getDate() + 1)
      }
    })

    // Build mood map
    const moodMap: Record<string, string> = {}
    const symptomDates = new Set<string>()
    cycles.forEach((c) => {
      if (c.mood) moodMap[c.date] = c.mood
      if (c.symptoms && c.symptoms.length > 0) symptomDates.add(c.date)
    })

    // Use smart cycle length
    const smartCycleLength = predictions.getSmartCycleLength(periods, profile.averageCycleLength)
    const sortedPeriods = [...periods].sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )
    const effectiveLastStart =
      sortedPeriods.length > 0 ? sortedPeriods[0].startDate : profile.lastPeriodStart

    const today = new Date().toISOString().split("T")[0]
    const calendarDays: DayInfo[] = []

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate()
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthLastDay - i)
      const dateStr = d.toISOString().split("T")[0]
      calendarDays.push({
        date: dateStr,
        dayOfMonth: prevMonthLastDay - i,
        isCurrentMonth: false,
        phase: "normal",
        isPeriodLogged: false,
        mood: undefined,
        hasSymptoms: false,
        isToday: false,
      })
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day)
      const dateStr = d.toISOString().split("T")[0]
      const phase = predictions.getPhaseForDate(
        dateStr,
        effectiveLastStart,
        smartCycleLength,
        profile.periodDuration,
      )
      // If the day is actually logged as a period, override phase
      const actualPhase = periodDates.has(dateStr) ? "period" : phase
      calendarDays.push({
        date: dateStr,
        dayOfMonth: day,
        isCurrentMonth: true,
        phase: actualPhase,
        isPeriodLogged: periodDates.has(dateStr),
        mood: moodMap[dateStr],
        hasSymptoms: symptomDates.has(dateStr),
        isToday: dateStr === today,
      })
    }

    // Next month days
    const remaining = 42 - calendarDays.length
    for (let day = 1; day <= remaining; day++) {
      const d = new Date(year, month + 1, day)
      const dateStr = d.toISOString().split("T")[0]
      calendarDays.push({
        date: dateStr,
        dayOfMonth: day,
        isCurrentMonth: false,
        phase: "normal",
        isPeriodLogged: false,
        mood: undefined,
        hasSymptoms: false,
        isToday: false,
      })
    }

    setDays(calendarDays)
  }, [currentMonth, profile, refreshKey])

  const phaseColors: Record<CycleData["type"], string> = {
    period: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
    fertile: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
    ovulation: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800",
    normal: " bg-blue-100/30 text-foreground border-border hover:bg-blue-100",
  }

  const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

  const moodEmojis: Record<string, string> = {
    Happy: "😊", Calm: "😌", Good: "🙂", Tired: "😴",
    Irritable: "😤", Sad: "😢", Anxious: "😰", Energized: "⚡",
  }

  return (
  <BloomCard className="space-y-4 w-full">

    {/* Header */}
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
      <h2 className="text-xl sm:text-2xl font-serif text-foreground">
        {currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
      </h2>

      <div className="flex gap-2 w-full sm:w-auto">
        <button
          onClick={() =>
            setCurrentMonth(
              new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
            )
          }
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
          onClick={() =>
            setCurrentMonth(
              new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
            )
          }
          className="flex-1 sm:flex-initial px-3 py-2 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-colors font-medium text-sm"
        >
          Next →
        </button>
      </div>
    </div>

    {/* Legend */}
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-muted/30 p-3 rounded-lg">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-3 h-3 rounded-full bg-red-400/60" />
        <span className="text-muted-foreground truncate">Period</span>
      </div>

      <div className="flex items-center gap-2 min-w-0">
        <div className="w-3 h-3 rounded-full bg-yellow-400/70" />
        <span className="text-muted-foreground truncate">Ovulation</span>
      </div>

      <div className="flex items-center gap-2 min-w-0">
        <div className="w-3 h-3 rounded-full bg-orange-400/60" />
        <span className="text-muted-foreground truncate">Fertile</span>
      </div>

      <div className="flex items-center gap-2 min-w-0">
        <div className="w-3 h-3 rounded-full bg-muted/80" />
        <span className="text-muted-foreground truncate">Normal</span>
      </div>
    </div>

    {/* Calendar */}
    <div className="space-y-2 w-full">

      {/* Weekdays */}
      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((d) => (
          <div
            key={d}
            className="text-center text-xs font-bold text-muted-foreground py-2"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => (
          <button
            key={day.date}
            onClick={() =>
              setSelectedDay(selectedDay?.date === day.date ? null : day)
            }
            className={`aspect-square flex items-center justify-center rounded-lg text-xs sm:text-sm font-semibold border-2 transition-all hover:shadow-md active:scale-95 relative
              
              ${!day.isCurrentMonth ? "opacity-20 text-muted-foreground/30" : ""}
              ${phaseColors[day.phase]}
              ${day.isToday ? "ring-2 ring-primary ring-offset-2" : ""}
              ${selectedDay?.date === day.date ? "shadow-lg ring-2 ring-primary ring-offset-2" : ""}
            `}
          >
            <div className="relative w-full h-full flex items-center justify-center">
              {day.dayOfMonth}

              {day.isPeriodLogged && (
                <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
              )}

              {day.mood && (
                <span className="absolute bottom-0.5 text-[10px]">
                  {moodEmojis[day.mood] || "•"}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>

    {/* Selected Day Info */}
    {selectedDay && selectedDay.isCurrentMonth && (
      <div className="pt-3 border-t border-border space-y-2">
        <p className="text-sm font-semibold text-foreground">
          {new Date(selectedDay.date + "T00:00:00").toLocaleDateString(
            "en-US",
            {
              weekday: "long",
              month: "long",
              day: "numeric",
            }
          )}
        </p>

        <div className="flex flex-wrap gap-2 text-xs">
          <span className={`px-2 py-1 rounded-full ${phaseColors[selectedDay.phase]}`}>
            {selectedDay.phase.charAt(0).toUpperCase() + selectedDay.phase.slice(1)} phase
          </span>

          {selectedDay.isPeriodLogged && (
            <span className="px-2 py-1 rounded-full bg-red-100 text-red-700">
              Period logged
            </span>
          )}

          {selectedDay.mood && (
            <span className="px-2 py-1 rounded-full bg-primary/10 text-primary">
              {moodEmojis[selectedDay.mood]} {selectedDay.mood}
            </span>
          )}

          {selectedDay.hasSymptoms && (
            <span className="px-2 py-1 rounded-full bg-muted text-muted-foreground">
              Has symptoms
            </span>
          )}
        </div>
      </div>
    )}
  </BloomCard>
)
}
