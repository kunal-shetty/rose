"use client"

import { useMemo, useState } from "react"
import { useBloomData } from "@/hooks/use-bloom-storage"
import { PHASES } from "@/lib/constants"
import { getCycleContext, getLoggedPeriodDates, predictPhaseForDate } from "@/lib/cycle"
import { addDays, formatShort, formatWeekday } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { BloomCard } from "../shared/bloom-card"
import { BloomButton } from "../shared/bloom-button"
import { QuickTracker } from "../tracking/quick-tracker"
import { PeriodTracker } from "../tracking/period-tracker"
import { MonthlyCalendar } from "./monthly-calendar"

export function CalendarView() {
  const { periods, profile } = useBloomData()
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [loggingPeriod, setLoggingPeriod] = useState(false)

  // derived fresh from the store so it updates right after logging
  const selected = useMemo(() => {
    if (!selectedDate || !profile) return null
    const ctx = getCycleContext(profile, periods)
    const isLogged = getLoggedPeriodDates(periods, profile.periodDuration, ctx.today).has(selectedDate)
    return {
      date: selectedDate,
      isToday: selectedDate === ctx.today,
      isFuture: selectedDate > ctx.today,
      isLogged,
      predicted: isLogged ? null : predictPhaseForDate(selectedDate, ctx),
    }
  }, [selectedDate, profile, periods])

  const coveringPeriod =
    selected && profile
      ? periods.find(
          (p) =>
            selected.date >= p.startDate &&
            selected.date <= (p.endDate ?? addDays(p.startDate, profile.periodDuration - 1)),
        )
      : undefined

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-serif text-3xl font-semibold text-foreground">Calendar 🗓️</h1>
        <p className="text-sm text-muted-foreground font-medium">Tap a day to see or log how it went</p>
      </header>

      <MonthlyCalendar
        selectedDate={selectedDate}
        onSelectDay={(day) => {
          setSelectedDate(selectedDate === day.date ? null : day.date)
          setLoggingPeriod(false)
        }}
      />

      {selected && (
        <BloomCard key={selected.date} className="space-y-4 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-semibold text-foreground">{formatWeekday(selected.date)}</h2>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selected.isToday && (
                  <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary-ink">Today 💗</span>
                )}
                {selected.isLogged && (
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", PHASES.period.chip)}>
                    🌷 Period logged
                  </span>
                )}
                {selected.predicted && (
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", PHASES[selected.predicted].chip)}>
                    {PHASES[selected.predicted].emoji} {selected.predicted === "period" ? "Predicted period" : PHASES[selected.predicted].label}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="text-xs font-bold text-muted-foreground hover:text-foreground"
            >
              Close
            </button>
          </div>

          {selected.isFuture ? (
            <p className="text-sm text-muted-foreground">
              {selected.predicted
                ? `${PHASES[selected.predicted].blurb}`
                : "Nothing predicted for this day yet."}{" "}
              You can log this day once it arrives ✨
            </p>
          ) : (
            <>
              <QuickTracker date={selected.date} embedded />

              {coveringPeriod ? (
                <p className="text-xs text-muted-foreground rounded-2xl bg-muted/60 px-3 py-2">
                  Part of your period that started {formatShort(coveringPeriod.startDate)}. You can edit it in History.
                </p>
              ) : loggingPeriod ? (
                <PeriodTracker
                  key={selected.date}
                  initialStartDate={selected.date}
                  defaultOpen
                  onPeriodSaved={() => setLoggingPeriod(false)}
                  onCancel={() => setLoggingPeriod(false)}
                />
              ) : (
                <BloomButton variant="soft" className="w-full" onClick={() => setLoggingPeriod(true)}>
                  🌷 My period started this day
                </BloomButton>
              )}
            </>
          )}
        </BloomCard>
      )}
    </div>
  )
}
