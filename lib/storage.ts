// LocalStorage and IndexedDB utilities for BloomDays data persistence
// All data stays on device - no backend or cloud storage

export interface PeriodData {
  id: string
  startDate: string
  endDate?: string
  flowLevel: "light" | "medium" | "heavy"
  notes?: string
  symptoms: string[]
  mood?: string
}

export interface CycleData {
  id: string
  date: string
  type: "period" | "ovulation" | "fertile" | "normal"
  symptoms?: string[]
  mood?: string
  flowLevel?: "light" | "medium" | "heavy"
  notes?: string
}

export interface UserProfile {
  name: string
  lastPeriodStart: string
  averageCycleLength: number
  periodDuration: number
  createdAt: string
}

export interface AppSettings {
  remindersEnabled: boolean
  reminderTime?: string
  pinEnabled: boolean
  pin?: string
}

const STORAGE_KEYS = {
  PROFILE: "bloomdays_profile",
  PERIODS: "bloomdays_periods",
  CYCLES: "bloomdays_cycles",
  SETTINGS: "bloomdays_settings",
}

export const storage = {
  // Profile
  getProfile: (): UserProfile | null => {
    if (typeof window === "undefined") return null
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE)
    return data ? JSON.parse(data) : null
  },

  saveProfile: (profile: UserProfile): void => {
    if (typeof window === "undefined") return
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile))
  },

  // Periods
  getPeriods: (): PeriodData[] => {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(STORAGE_KEYS.PERIODS)
    return data ? JSON.parse(data) : []
  },

  savePeriod: (period: PeriodData): void => {
    if (typeof window === "undefined") return
    const periods = storage.getPeriods()
    const index = periods.findIndex((p) => p.id === period.id)
    if (index >= 0) {
      periods[index] = period
    } else {
      periods.push(period)
    }
    localStorage.setItem(STORAGE_KEYS.PERIODS, JSON.stringify(periods))

    // Auto-update profile's lastPeriodStart if this is the most recent period
    const profile = storage.getProfile()
    if (profile) {
      const allPeriods = [...periods].sort(
        (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
      )
      const mostRecent = allPeriods[0]
      if (mostRecent && mostRecent.startDate > profile.lastPeriodStart) {
        storage.saveProfile({ ...profile, lastPeriodStart: mostRecent.startDate })
      }
    }
  },

  deletePeriod: (id: string): void => {
    if (typeof window === "undefined") return
    const periods = storage.getPeriods().filter((p) => p.id !== id)
    localStorage.setItem(STORAGE_KEYS.PERIODS, JSON.stringify(periods))

    // Re-sync profile's lastPeriodStart after deletion
    const profile = storage.getProfile()
    if (profile && periods.length > 0) {
      const sorted = [...periods].sort(
        (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
      )
      storage.saveProfile({ ...profile, lastPeriodStart: sorted[0].startDate })
    }
  },

  // Cycles (daily logs)
  getCycles: (): CycleData[] => {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(STORAGE_KEYS.CYCLES)
    return data ? JSON.parse(data) : []
  },

  getCycleForDate: (date: string): CycleData | null => {
    const cycles = storage.getCycles()
    return cycles.find((c) => c.date === date) || null
  },

  saveCycle: (cycle: CycleData): void => {
    if (typeof window === "undefined") return
    const cycles = storage.getCycles()
    const index = cycles.findIndex((c) => c.date === cycle.date)
    if (index >= 0) {
      cycles[index] = { ...cycles[index], ...cycle }
    } else {
      cycles.push(cycle)
    }
    localStorage.setItem(STORAGE_KEYS.CYCLES, JSON.stringify(cycles))
  },

  // Settings
  getSettings: (): AppSettings => {
    if (typeof window === "undefined") {
      return { remindersEnabled: false, pinEnabled: false }
    }
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS)
    return data ? JSON.parse(data) : { remindersEnabled: false, pinEnabled: false }
  },

  saveSettings: (settings: AppSettings): void => {
    if (typeof window === "undefined") return
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
  },

  // Clear all data
  clearAll: (): void => {
    if (typeof window === "undefined") return
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key))
  },
}

export const predictions = {
  getNextPeriodDate: (lastStartDate: string, cycleLength: number): string => {
    const last = new Date(lastStartDate)
    last.setHours(0, 0, 0, 0)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Find the next predicted period AFTER today
    let next = new Date(last.getTime() + cycleLength * 24 * 60 * 60 * 1000)
    while (next <= today) {
      next = new Date(next.getTime() + cycleLength * 24 * 60 * 60 * 1000)
    }
    return next.toISOString().split("T")[0]
  },

  getOvulationDate: (lastStartDate: string, cycleLength: number): string => {
    const nextPeriod = new Date(predictions.getNextPeriodDate(lastStartDate, cycleLength))
    // Ovulation is ~14 days before next period
    const ovulation = new Date(nextPeriod.getTime() - 14 * 24 * 60 * 60 * 1000)
    return ovulation.toISOString().split("T")[0]
  },

  getFertileWindow: (lastStartDate: string, cycleLength: number): { start: string; end: string } => {
    const ovulationStr = predictions.getOvulationDate(lastStartDate, cycleLength)
    const ovulation = new Date(ovulationStr)
    const start = new Date(ovulation.getTime() - 5 * 24 * 60 * 60 * 1000)
    const end = new Date(ovulation.getTime() + 1 * 24 * 60 * 60 * 1000)
    return {
      start: start.toISOString().split("T")[0],
      end: end.toISOString().split("T")[0],
    }
  },

  getPhaseForDate: (
    date: string,
    lastStartDate: string,
    cycleLength: number,
    periodDuration: number,
  ): CycleData["type"] => {
    const lastDate = new Date(lastStartDate)
    lastDate.setHours(0, 0, 0, 0)
    const currentDate = new Date(date)
    currentDate.setHours(0, 0, 0, 0)

    const daysSinceLastPeriod = Math.floor(
      (currentDate.getTime() - lastDate.getTime()) / (24 * 60 * 60 * 1000)
    )

    let dayInCycle = daysSinceLastPeriod % cycleLength
    if (dayInCycle < 0) dayInCycle += cycleLength

    const ovulationDay = cycleLength - 14
    const fertileStart = ovulationDay - 5
    const fertileEnd = ovulationDay + 1

    // Period takes priority, then exact ovulation day, then fertile window
    if (dayInCycle < periodDuration) return "period"
    if (dayInCycle === ovulationDay) return "ovulation"
    if (dayInCycle >= fertileStart && dayInCycle <= fertileEnd) return "fertile"
    return "normal"
  },

  getDaysUntilNextPeriod: (lastStartDate: string, cycleLength: number): number => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const nextPeriodStr = predictions.getNextPeriodDate(lastStartDate, cycleLength)
    const nextPeriod = new Date(nextPeriodStr)
    nextPeriod.setHours(0, 0, 0, 0)
    return Math.ceil((nextPeriod.getTime() - today.getTime()) / (24 * 60 * 60 * 1000))
  },

  getCurrentDayInCycle: (lastStartDate: string, cycleLength: number): number => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const last = new Date(lastStartDate)
    last.setHours(0, 0, 0, 0)
    const daysSinceLast = Math.floor((today.getTime() - last.getTime()) / (24 * 60 * 60 * 1000))
    return (daysSinceLast % cycleLength) + 1
  },

  getSmartCycleLength: (periods: PeriodData[], fallback: number): number => {
    const sorted = [...periods].sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )
    const lengths: number[] = []
    for (let i = 1; i < sorted.length; i++) {
      const diff = Math.round(
        (new Date(sorted[i - 1].startDate).getTime() - new Date(sorted[i].startDate).getTime()) /
          (24 * 60 * 60 * 1000)
      )
      if (diff >= 20 && diff <= 45) lengths.push(diff)
    }
    if (lengths.length === 0) return fallback
    return Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)
  },
}
