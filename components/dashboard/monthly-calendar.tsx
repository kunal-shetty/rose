"use client"

import { useMemo, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useBloomData } from "@/hooks/use-bloom-storage"
import { getCheckinMap, getCycleContext, getLoggedPeriodDates, predictPhaseForDate } from "@/lib/cycle"
import { MOOD_EMOJI, PHASES, type Phase } from "@/lib/constants"
import { toISODate } from "@/lib/dates"
import type { CycleData } from "@/lib/storage"
import { cn } from "@/lib/utils"
import { BloomCard } from "../shared/bloom-card"

export interface DayInfo {
  date: string
  dayOfMonth: number
  isCurrentMonth: boolean
  isLogged: boolean
  predicted: Phase | null
  checkin?: CycleData
  isToday: boolean
  isFuture: boolean
}

interface MonthlyCalendarProps {
  selectedDate?: string | null
  onSelectDay?: (day: DayInfo) => void
}

const WEEK_DAYS = ["S", "M", "T", "W", "T", "F", "S"]

export function MonthlyCalendar({ selectedDate, onSelectDay }: MonthlyCalendarProps) {
  const { profile, periods, cycles } = useBloomData()
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const touchX = useRef<number | null>(null)

  const days = useMemo<DayInfo[]>(() => {
    if (!profile) return []
    const ctx = getCycleContext(profile, periods)
    const logged = getLoggedPeriodDates(periods, profile.periodDuration, ctx.today)
    const checkins = getCheckinMap(cycles)

    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const startOffset = new Date(year, month, 1).getDay()

    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(year, month, 1 - startOffset + i)
      const date = toISODate(d)
      const isLogged = logged.has(date)
      return {
        date,
        dayOfMonth: d.getDate(),
        isCurrentMonth: d.getMonth() === month,
        isLogged,
        predicted: isLogged ? null : predictPhaseForDate(date, ctx),
        checkin: checkins.get(date),
        isToday: date === ctx.today,
        isFuture: date > ctx.today,
      }
    })
  }, [profile, periods, cycles, currentMonth])

  const shiftMonth = (delta: number) =>
    setCurrentMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1))

  const now = new Date()
  const isThisMonth = currentMonth.getFullYear() === now.getFullYear() && currentMonth.getMonth() === now.getMonth()

  return (
    <BloomCard variant="glass" className="space-y-4 w-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="Previous month"
          className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-foreground active:scale-90 transition-transform"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <h2 className="font-serif text-xl font-semibold text-foreground">
            {currentMonth.toLocaleDateString("en-US", { month: "long" })}
          </h2>
          <p className="text-xs font-bold text-muted-foreground">{currentMonth.getFullYear()}</p>
        </div>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label="Next month"
          className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-foreground active:scale-90 transition-transform"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      {!isThisMonth && (
        <div className="flex justify-center -mt-2">
          <button
            type="button"
            onClick={() => setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1))}
            className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary-ink"
          >
            Back to today
          </button>
        </div>
      )}

      {/* Grid */}
      <div
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 60) shiftMonth(dx < 0 ? 1 : -1)
          touchX.current = null
        }}
      >
        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEK_DAYS.map((d, i) => (
            <div key={i} className="text-center text-[11px] font-extrabold text-muted-foreground py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const selected = selectedDate === day.date
            const mood = day.checkin?.mood
            const hasSymptoms = !!day.checkin?.symptoms?.length
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onSelectDay?.(day)}
                aria-label={`${day.date}${day.isLogged ? ", period logged" : day.predicted ? `, predicted ${PHASES[day.predicted].label}` : ""}`}
                aria-pressed={selected}
                className={cn(
                  "relative aspect-square rounded-2xl text-sm font-bold transition-all duration-200 active:scale-90 flex flex-col items-center justify-center",
                  !day.isCurrentMonth && "opacity-35",
                  day.isLogged
                    ? "bg-phase-period text-white shadow-sm"
                    : day.predicted === "period"
                      ? "border-2 border-dashed border-phase-period/70 bg-phase-period/10 text-phase-period-ink"
                      : day.predicted === "ovulation" || day.predicted === "fertile"
                        ? PHASES[day.predicted].cell
                        : "text-foreground hover:bg-muted",
                  day.isToday && "ring-2 ring-primary-ink ring-offset-2 ring-offset-card",
                  selected && "scale-105 ring-2 ring-foreground/70 ring-offset-2 ring-offset-card",
                )}
              >
                {day.isToday && (
                  <span aria-hidden className="absolute -top-2 text-[10px]">
                    💗
                  </span>
                )}
                <span className="leading-none">{day.dayOfMonth}</span>
                <span className="h-3 text-[10px] leading-3 mt-0.5" aria-hidden>
                  {mood ? MOOD_EMOJI[mood] ?? "•" : day.predicted === "ovulation" ? "✨" : ""}
                </span>
                {hasSymptoms && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-1 right-1 h-1.5 w-1.5 rounded-full",
                      day.isLogged ? "bg-white" : "bg-secondary",
                    )}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-[11px] font-bold text-muted-foreground pt-1">
        <Legend swatch="bg-phase-period" label="Period" />
        <Legend swatch="border-2 border-dashed border-phase-period/70 bg-phase-period/10" label="Predicted" />
        <Legend swatch="bg-phase-fertile/40" label="Fertile" />
        <Legend swatch="bg-phase-ovulation/60" label="Ovulation" />
        <Legend swatch="bg-secondary" label="Symptoms" round />
      </div>
    </BloomCard>
  )
}

function Legend({ swatch, label, round }: { swatch: string; label: string; round?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn(round ? "h-2 w-2 rounded-full" : "h-3.5 w-3.5 rounded-md", swatch)} />
      {label}
    </span>
  )
}
