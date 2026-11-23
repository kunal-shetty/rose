// Cycle maths — the single source of truth for predictions shown anywhere in the app.

import { addDays, diffDays, todayISO } from "./dates"
import type { Phase } from "./constants"
import type { CycleData, PeriodData, UserProfile } from "./storage"

/** How long past the expected date we call a period "late" before assuming it just wasn't logged. */
const LATE_WINDOW_DAYS = 14

export function sortPeriodsDesc(periods: PeriodData[]): PeriodData[] {
  return [...periods].sort((a, b) => b.startDate.localeCompare(a.startDate))
}

/** Average of recent gaps between logged period starts (ignores implausible gaps). */
export function getSmartCycleLength(periods: PeriodData[], fallback: number): number {
  const lengths = getCycleLengths(periods).slice(0, 6)
  if (lengths.length === 0) return fallback
  return Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)
}

/** Gaps between consecutive logged starts, newest first, in days. */
export function getCycleLengths(periods: PeriodData[]): number[] {
  const sorted = sortPeriodsDesc(periods)
  const lengths: number[] = []
  for (let i = 1; i < sorted.length; i++) {
    const diff = diffDays(sorted[i].startDate, sorted[i - 1].startDate)
    if (diff >= 20 && diff <= 45) lengths.push(diff)
  }
  return lengths
}

/** Latest of the newest logged start and the profile date (onboarding / settings). */
export function getEffectiveLastStart(profile: UserProfile, periods: PeriodData[]): string {
  const latestLogged = sortPeriodsDesc(periods)[0]?.startDate
  if (!latestLogged) return profile.lastPeriodStart
  return latestLogged > profile.lastPeriodStart ? latestLogged : profile.lastPeriodStart
}

/** Phase for a 0-based day within a cycle. */
export function phaseForCycleDay(day: number, cycleLength: number, periodDuration: number): Phase {
  const ovulationDay = Math.max(periodDuration, cycleLength - 14)
  const fertileStart = ovulationDay - 5
  const fertileEnd = ovulationDay + 1
  if (day < periodDuration) return "period"
  if (day === ovulationDay) return "ovulation"
  if (day >= fertileStart && day <= fertileEnd) return "fertile"
  if (day < fertileStart) return "follicular"
  return "luteal"
}

export interface CycleContext {
  today: string
  /** start of the cycle we're in (may be projected if the user stopped logging) */
  cycleStart: string
  cycleLength: number
  periodDuration: number
  /** 1-based; can exceed cycleLength when late */
  dayInCycle: number
  phase: Phase
  nextPeriod: string
  /** negative when late */
  daysUntilNext: number
  isLate: boolean
  daysLate: number
  /** true when we rolled predictions forward because nothing was logged for a long time */
  isProjected: boolean
  ovulationDate: string
  fertileStart: string
  fertileEnd: string
  /** a logged period with no end date that's still plausibly going */
  ongoingPeriod: PeriodData | null
  /** day N of the current period (1-based), when on period */
  periodDay: number | null
}

export function getCycleContext(
  profile: UserProfile,
  periods: PeriodData[],
  today: string = todayISO(),
): CycleContext {
  const cycleLength = getSmartCycleLength(periods, profile.averageCycleLength)
  const periodDuration = profile.periodDuration
  const lastStart = getEffectiveLastStart(profile, periods)

  let cycleStart = lastStart
  let isProjected = false
  let daysSince = diffDays(lastStart, today)

  if (daysSince < 0) {
    // last period date is in the future (bad input) — treat it as starting today
    cycleStart = today
    daysSince = 0
  } else if (daysSince >= cycleLength + LATE_WINDOW_DAYS) {
    // Nothing logged for a long time: project forward to the current cycle.
    const cycles = Math.floor(daysSince / cycleLength)
    cycleStart = addDays(lastStart, cycles * cycleLength)
    daysSince = diffDays(cycleStart, today)
    isProjected = true
  }

  const nextPeriod = addDays(cycleStart, cycleLength)
  const daysUntilNext = diffDays(today, nextPeriod)
  const isLate = daysUntilNext < 0
  const ovulationOffset = Math.max(periodDuration, cycleLength - 14)
  const ovulationDate = addDays(cycleStart, ovulationOffset)

  const latest = sortPeriodsDesc(periods)[0]
  // Open-ended latest period: offer an "it ended" button for a couple of days past the usual length.
  const ongoingPeriod =
    latest &&
    !latest.endDate &&
    latest.startDate <= today &&
    diffDays(latest.startDate, today) < periodDuration + 3
      ? latest
      : null

  let phase: Phase = isLate ? "luteal" : phaseForCycleDay(daysSince, cycleLength, periodDuration)
  let periodDay: number | null = phase === "period" ? daysSince + 1 : null

  // A logged period always wins over predictions (open-ended ones last the usual duration).
  const loggedToday = periods.find((p) => {
    const end = p.endDate ?? addDays(p.startDate, periodDuration - 1)
    return today >= p.startDate && today <= end
  })
  if (loggedToday) {
    phase = "period"
    periodDay = diffDays(loggedToday.startDate, today) + 1
  } else if (phase === "period" && periods.some((p) => p.startDate === cycleStart && p.endDate)) {
    // That period was logged and has already ended.
    phase = phaseForCycleDay(Math.max(daysSince, periodDuration), cycleLength, periodDuration)
    periodDay = null
  }

  return {
    today,
    cycleStart,
    cycleLength,
    periodDuration,
    dayInCycle: daysSince + 1,
    phase,
    nextPeriod,
    daysUntilNext,
    isLate,
    daysLate: isLate ? -daysUntilNext : 0,
    isProjected,
    ovulationDate,
    fertileStart: addDays(ovulationDate, -5),
    fertileEnd: addDays(ovulationDate, 1),
    ongoingPeriod,
    periodDay,
  }
}

/** Every calendar day covered by a logged period. Open-ended periods use the usual duration. */
export function getLoggedPeriodDates(periods: PeriodData[], periodDuration: number, today = todayISO()): Set<string> {
  const latestId = sortPeriodsDesc(periods)[0]?.id
  const dates = new Set<string>()
  for (const p of periods) {
    let end = p.endDate
    if (!end) {
      end = addDays(p.startDate, periodDuration - 1)
      // an ongoing period shouldn't paint the future as "logged" (predictions cover that)
      if (p.id === latestId && end > today) end = today < p.startDate ? p.startDate : today
    }
    if (end < p.startDate) end = p.startDate
    const length = Math.min(diffDays(p.startDate, end), 20)
    for (let i = 0; i <= length; i++) dates.add(addDays(p.startDate, i))
  }
  return dates
}

/** Predicted phase for a future (or today's) date. Returns null for past dates — those show logs only. */
export function predictPhaseForDate(date: string, ctx: CycleContext): Phase | null {
  if (date < ctx.today) return null
  if (ctx.isLate) {
    // Period expected any day now: show it starting today.
    const day = diffDays(ctx.today, date) % ctx.cycleLength
    return phaseForCycleDay(day, ctx.cycleLength, ctx.periodDuration)
  }
  let day = diffDays(ctx.cycleStart, date) % ctx.cycleLength
  if (day < 0) day += ctx.cycleLength
  return phaseForCycleDay(day, ctx.cycleLength, ctx.periodDuration)
}

export function getCheckinMap(cycles: CycleData[]): Map<string, CycleData> {
  return new Map(cycles.map((c) => [c.date, c]))
}

/** Periods whose range overlaps or starts within a few days of `startDate` (excluding `ignoreId`). */
export function findNearbyPeriod(
  periods: PeriodData[],
  startDate: string,
  periodDuration: number,
  ignoreId?: string,
): PeriodData | undefined {
  return periods.find((p) => {
    if (p.id === ignoreId) return false
    const end = p.endDate ?? addDays(p.startDate, periodDuration - 1)
    return startDate >= addDays(p.startDate, -3) && startDate <= addDays(end, 3)
  })
}
