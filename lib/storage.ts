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

// Profile Management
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
  },

  deletePeriod: (id: string): void => {
    if (typeof window === "undefined") return
    const periods = storage.getPeriods().filter((p) => p.id !== id)
    localStorage.setItem(STORAGE_KEYS.PERIODS, JSON.stringify(periods))
  },

  // Cycles
  getCycles: (): CycleData[] => {
    if (typeof window === "undefined") return []
    const data = localStorage.getItem(STORAGE_KEYS.CYCLES)
    return data ? JSON.parse(data) : []
  },

  saveCycle: (cycle: CycleData): void => {
    if (typeof window === "undefined") return
    const cycles = storage.getCycles()
    const index = cycles.findIndex((c) => c.id === cycle.id)
    if (index >= 0) {
      cycles[index] = cycle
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

// Cycle prediction utilities
export const predictions = {
  getNextPeriodDate: (lastStartDate: string, cycleLength: number): string => {
    const last = new Date(lastStartDate)
    const next = new Date(last.getTime() + cycleLength * 24 * 60 * 60 * 1000)
    return next.toISOString().split("T")[0]
  },

  getOvulationDate: (lastStartDate: string, cycleLength: number): string => {
    const last = new Date(lastStartDate)
    const ovulation = new Date(last.getTime() + (cycleLength - 14) * 24 * 60 * 60 * 1000)
    return ovulation.toISOString().split("T")[0]
  },

  getFertileWindow: (lastStartDate: string, cycleLength: number): { start: string; end: string } => {
    const last = new Date(lastStartDate)
    const ovulation = new Date(last.getTime() + (cycleLength - 14) * 24 * 60 * 60 * 1000)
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
    const currentDate = new Date(date)
    const daysSinceLastPeriod = Math.floor((currentDate.getTime() - lastDate.getTime()) / (24 * 60 * 60 * 1000))
    const dayInCycle = daysSinceLastPeriod % cycleLength

    if (dayInCycle < periodDuration) return "period"
    if (dayInCycle >= cycleLength - 14 - 5 && dayInCycle <= cycleLength - 14 + 1) return "fertile"
    if (dayInCycle === cycleLength - 14) return "ovulation"
    return "normal"
  },
}
